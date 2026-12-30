// Bloom cloud layer: login, backup, partner connection, live stats and comments (Firebase)
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,signOut,updateProfile,sendPasswordResetEmail,sendEmailVerification,reload} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,setDoc,getDoc,updateDoc,deleteDoc,addDoc,writeBatch,collection,query,where,orderBy,onSnapshot,serverTimestamp,deleteField} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig, ADMIN_EMAIL} from './firebase-config.js';

if (!window.__bloomCloudLoaded) {
window.__bloomCloudLoaded = true;

// ADMIN_EMAIL is loaded from gitignored firebase-config.js (must match firestore.rules isAdmin()).
const VALID_PLATFORMS = new Set(['windows-pwa', 'android-pwa', 'ios-pwa', 'macos-pwa', 'linux-pwa', 'web-mobile', 'web-desktop', 'web']);

const C = {
  configured: false,
  ready: false,
  syncReady: false,
  busy: false,
  user: null,
  isAdmin: false,
  me: null,
  pair: null,
  partnerCard: null,
  comments: [],
  invIn: [],
  invOut: [],
  backupConflict: false,
  lastBackupAt: null,
  lastCardAt: null,
  notice: '',
  msg: '',
  err: ''
};
window.Cloud = C;

const emit = () => document.dispatchEvent(new CustomEvent('cloud'));
const clamp = (n, min, max) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
};
const normEmail = e => (e || '').trim().toLowerCase();
const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const pairIdFor = (a, b) => (a < b ? `${a}__${b}` : `${b}__${a}`);
const inviteIdFor = (fromUid, toEmail) => `${fromUid}__${normEmail(toEmail)}`;
const utf8Bytes = s => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : new Blob([s]).size);

function isStandalone() {
  try {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  } catch (e) {
    return false;
  }
}

function detectPlatform() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const stand = isStandalone();
  if (/android/.test(ua)) return stand ? 'android-pwa' : 'web-mobile';
  if (/iphone|ipad|ipod/.test(ua)) return stand ? 'ios-pwa' : 'web-mobile';
  if (/win/.test(ua)) return stand ? 'windows-pwa' : 'web-desktop';
  if (/mac/.test(ua)) return stand ? 'macos-pwa' : 'web-desktop';
  if (/linux/.test(ua)) return stand ? 'linux-pwa' : 'web-desktop';
  return 'web';
}

function getDeviceId() {
  try {
    let id = localStorage.getItem('bloom_device_id');
    if (id && id.length >= 16 && id.length <= 80) return id;
    const arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    id = 'dev_' + Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('bloom_device_id', id);
    return id;
  } catch (e) {
    return '';
  }
}

async function recordInstall(source) {
  if (!C.configured || !db) return;
  try {
    if (localStorage.getItem('bloom_install_logged') === '1') return;
    const deviceId = getDeviceId();
    if (!deviceId) return;
    const platform = detectPlatform();
    const validSource = source === 'appinstalled' ? 'appinstalled' : 'standalone';
    await setDoc(doc(db, 'installs', deviceId), {
      platform: VALID_PLATFORMS.has(platform) ? platform : 'web',
      source: validSource,
      installedAt: serverTimestamp()
    });
    localStorage.setItem('bloom_install_logged', '1');
  } catch (e) {
    // Already recorded or offline — safe to ignore
  }
}

async function syncDirectory(u, nameOverride) {
  if (!db || !u || !u.uid) return;
  try {
    const dRef = doc(db, 'directory', u.uid);
    const snap = await getDoc(dRef);
    const displayName = String(nameOverride || u.displayName || (u.email ? u.email.split('@')[0] : 'Bloom User')).trim().slice(0, 100);
    const platform = detectPlatform();
    const safePlatform = VALID_PLATFORMS.has(platform) ? platform : 'web';
    if (!snap.exists()) {
      await setDoc(dRef, {
        name: displayName || 'Bloom User',
        joinedAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
        platform: safePlatform
      });
    } else {
      await updateDoc(dRef, {
        name: displayName || 'Bloom User',
        lastActiveAt: serverTimestamp(),
        platform: safePlatform
      });
    }
  } catch (e) {
    // Non-blocking stats sync
  }
}

const DEFAULT_BOOKS = new Set(['Ikigai', 'Atomic Habits', 'Deep Work', 'The Alchemist']);
const DEFAULT_HABITS = new Set(['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'hstudy']);

C.configured = !!(
  firebaseConfig &&
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.authDomain &&
  !/PASTE/i.test(firebaseConfig.apiKey) &&
  !/PASTE/i.test(firebaseConfig.projectId) &&
  !/PASTE/i.test(firebaseConfig.authDomain)
);

let app, auth, db;
let unsubs = [];
let pairUnsub = null;
let pairDataUnsubs = [];
let pairKey = '';
let lastCard = '';
let lastBk = '';
let authGen = 0;
let hasRemoteBackup = false;
let backupInFlight = null;
let backupPending = false;
let backupPendingForce = false;
let linkingPair = false;
let unpairing = false;

const ERR_MAP = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-login-credentials': 'Wrong email or password.',
  'auth/user-not-found': 'No account with that email.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/email-already-in-use': 'That email already has an account. Try signing in.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/invalid-email': 'That email does not look right.',
  'auth/popup-closed-by-user': 'The sign-in window was closed.',
  'auth/popup-blocked': 'Your browser blocked the sign-in popup. Please allow popups and try again.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled. Please try again.',
  'auth/unauthorized-domain': 'This domain is not authorized in Firebase Authentication settings.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase Authentication.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/requires-recent-login': 'Please sign out and sign back in to perform this action.',
  'permission-denied': 'Not allowed. Check that the latest Firestore security rules are published.'
};
const nice = e => ERR_MAP[e && e.code] || (e && e.message) || 'Something went wrong.';

async function run(fn) {
  C.err = '';
  C.msg = '';
  C.busy = true;
  emit();
  let ok = false;
  try {
    await fn();
    ok = true;
  } catch (e) {
    C.err = nice(e);
  } finally {
    C.busy = false;
    emit();
  }
  return ok;
}

// ---- local storage helpers ----
function localMap() {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf('bloom') === 0 && k !== 'bloom_uid' && k !== 'bloom_guest') {
      o[k] = localStorage.getItem(k);
    }
  }
  return o;
}

function sortKeys(obj) {
  const out = {};
  Object.keys(obj).sort().forEach(k => { out[k] = obj[k]; });
  return out;
}

function snapshot() {
  return JSON.stringify(sortKeys(localMap()));
}

function wipeLocal() {
  const del = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf('bloom') === 0 && k !== 'bloom_uid' && k !== 'bloom_guest') {
      del.push(k);
    }
  }
  del.forEach(k => localStorage.removeItem(k));
}

function parseBackup(str) {
  if (typeof str !== 'string' || !str) return null;
  try {
    const o = JSON.parse(str);
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  } catch (e) {
    return null;
  }
}

function isDataEmpty(mapObj) {
  if (!mapObj || typeof mapObj !== 'object') return true;
  for (const k of Object.keys(mapObj)) {
    const raw = mapObj[k];
    if (typeof raw !== 'string') continue;
    let v;
    try { v = JSON.parse(raw); } catch (e) { continue; }
    if (!v || typeof v !== 'object') continue;

    if (k.indexOf('bloom_day_') === 0) {
      if ((v.tasks || []).length > 0) return false;
      if ((v.top || []).some(t => t && String(t.t || '').trim() !== '')) return false;
      if ((+v.water || 0) > 0) return false;
      if (v.mood != null && v.mood >= 0) return false;
      if (String(v.sleep || '').trim() !== '') return false;
      if (String(v.study || '').trim() !== '') return false;
      if ((+v.focus || 0) > 0) return false;
      if (String(v.journal || '').trim() !== '') return false;
      if (String(v.grat || '').trim() !== '') return false;
      if (String(v.plan || '').trim() !== '') return false;
      if ((v.sched || []).length > 0) return false;
      if (v.meals && Object.values(v.meals).some(m => m && String(m.t || '').trim() !== '')) return false;
      if (v.hab && Object.values(v.hab).some(Boolean)) return false;
      if (v.hval && Object.values(v.hval).some(n => +n > 0)) return false;
    } else if (k === 'bloom_plan') {
      if (String(v.goal || '').trim() !== '') return false;
      if (String(v.why || '').trim() !== '') return false;
      if (String(v.gain || '').trim() !== '') return false;
      if ((v.skills || []).length > 0) return false;
      if ((v.ms || []).length > 0) return false;
      if (v.bal && Object.values(v.bal).some(n => +n !== 5)) return false;
      if (Array.isArray(v.books)) {
        if (v.books.length > 4) return false;
        if (v.books.length === 0 && v.seeded) return false;
        if (v.books.some(b => (+b.p || 0) > 0 || !DEFAULT_BOOKS.has(b.t))) return false;
      }
      if (Array.isArray(v.habits)) {
        if (v.habits.some(h => !h || !DEFAULT_HABITS.has(h.id))) return false;
        if (v.hseed && v.habits.length !== 9) return false;
      }
    } else if (k.indexOf('bloom_wr_') === 0) {
      if (['good', 'change', 'focus'].some(f => String(v[f] || '').trim() !== '')) return false;
    } else if (k === 'bloom_partner') {
      if (v.card || (v.mine || []).length > 0) return false;
    } else if (k === 'bloom1') {
      if (String(v.quote || '').trim() !== '') return false;
      if (String(v.pstatus || '').trim() !== '') return false;
    }
  }
  return true;
}

function restoreData(str) {
  const o = parseBackup(str);
  if (!o) throw new Error('Backup data is invalid or corrupted.');
  wipeLocal();
  Object.keys(o).forEach(k => {
    if (k.indexOf('bloom') === 0 && k !== 'bloom_uid' && k !== 'bloom_guest' && typeof o[k] === 'string') {
      localStorage.setItem(k, o[k]);
    }
  });
}

// ---- listeners ----
function detachPairData() {
  pairDataUnsubs.forEach(f => f());
  pairDataUnsubs = [];
}

function detachPair() {
  if (pairUnsub) {
    pairUnsub();
    pairUnsub = null;
  }
  detachPairData();
  pairKey = '';
  C.pair = null;
  C.partnerCard = null;
  C.comments = [];
}

function clearListeners() {
  unsubs.forEach(f => f());
  unsubs = [];
  detachPair();
  C.me = null;
  C.invIn = [];
  C.invOut = [];
}

function attachPairData(pid, pu) {
  if (pairDataUnsubs.length) return;
  pairDataUnsubs.push(onSnapshot(doc(db, 'cards', pu), s => {
    C.partnerCard = s.exists() ? s.data() : null;
    emit();
  }, e => {
    if (e && e.code === 'permission-denied') {
      C.partnerCard = null;
      emit();
      return;
    }
    C.err = nice(e);
    emit();
  }));
  pairDataUnsubs.push(onSnapshot(query(collection(db, 'pairs', pid, 'comments'), orderBy('at')), s => {
    C.comments = s.docs.map(d => ({id: d.id, ...d.data()}));
    emit();
  }, e => {
    if (e && e.code === 'permission-denied') {
      C.comments = [];
      emit();
      return;
    }
    C.err = nice(e);
    emit();
  }));
}

function watchPair() {
  const pid = C.me && C.me.pairId;
  const pu = C.me && C.me.partnerUid;
  const key = (pid || '') + '|' + (pu || '');
  if (key === pairKey) return;
  detachPair();
  pairKey = key;
  if (!pid || !pu || !C.user) return;

  const expectedPid = pairIdFor(C.user.uid, pu);
  if (pid !== expectedPid) {
    // Inconsistent legacy pairId — clear our own reference safely
    setDoc(doc(db, 'users', C.user.uid), {pairId: null, partnerUid: null, partnerName: null}, {merge: true}).catch(() => {});
    return;
  }

  pairUnsub = onSnapshot(doc(db, 'pairs', pid), s => {
    if (!C.user) return;
    if (!s.exists() || s.data().active === false) {
      const wasActive = !!C.pair;
      detachPairData();
      C.pair = null;
      C.partnerCard = null;
      C.comments = [];
      if (!unpairing && (wasActive || (C.me && C.me.pairId === pid))) {
        C.notice = 'Your partner disconnected. You can invite someone new whenever you are ready.';
      }
      setDoc(doc(db, 'users', C.user.uid), {pairId: null, partnerUid: null, partnerName: null}, {merge: true}).catch(() => {});
      emit();
      return;
    }
    const data = s.data();
    if (!Array.isArray(data.members) || !data.members.includes(C.user.uid) || !data.members.includes(pu)) {
      detachPairData();
      C.pair = null;
      setDoc(doc(db, 'users', C.user.uid), {pairId: null, partnerUid: null, partnerName: null}, {merge: true}).catch(() => {});
      emit();
      return;
    }
    C.pair = {id: s.id, ...data};
    attachPairData(pid, pu);
    emit();
  }, e => {
    if (e && e.code === 'permission-denied') {
      detachPairData();
      C.pair = null;
      C.partnerCard = null;
      C.comments = [];
      emit();
      return;
    }
    C.err = nice(e);
    emit();
  });
}

// When the person I invited accepts, verify the pair is active before linking my side
async function finishInvites() {
  if (!C.user || !C.me || C.me.pairId || unpairing || linkingPair) return;
  const a = C.invOut.find(i => i.status === 'accepted' && i.pairId && i.acceptedBy);
  if (!a) return;
  const expectedPid = pairIdFor(C.user.uid, a.acceptedBy);
  if (a.pairId !== expectedPid) return;

  linkingPair = true;
  try {
    const pSnap = await getDoc(doc(db, 'pairs', a.pairId));
    if (!C.user || !pSnap.exists()) return;
    const p = pSnap.data();
    if (p.active !== true || !Array.isArray(p.members) || !p.members.includes(C.user.uid) || !p.members.includes(a.acceptedBy)) {
      return;
    }
    const partnerName = (a.acceptedByName || (p.names && p.names[a.acceptedBy]) || a.toEmail || 'Partner').slice(0, 100);
    await setDoc(doc(db, 'users', C.user.uid), {
      pairId: a.pairId,
      partnerUid: a.acceptedBy,
      partnerName
    }, {merge: true});
    C.notice = '';
  } catch (e) {
    C.err = nice(e);
    emit();
  } finally {
    linkingPair = false;
  }
}

function listen(u, gen) {
  if (gen !== authGen || !C.user || C.user.uid !== u.uid) return;
  const meRef = doc(db, 'users', u.uid);
  const mail = normEmail(u.email);
  setDoc(meRef, {
    email: u.email || '',
    emailLower: mail,
    name: (C.user.name || u.displayName || '').slice(0, 100)
  }, {merge: true}).catch(() => {});
  syncDirectory(u, C.user.name);

  unsubs.push(onSnapshot(meRef, s => {
    if (gen !== authGen) return;
    C.me = s.exists() ? s.data() : {};
    watchPair();
    finishInvites();
    emit();
  }, e => {
    if (gen !== authGen) return;
    C.err = nice(e);
    emit();
  }));

  if (mail && u.emailVerified) {
    unsubs.push(onSnapshot(query(collection(db, 'invites'), where('toEmail', '==', mail), where('status', '==', 'pending')), s => {
      if (gen !== authGen) return;
      C.invIn = s.docs.map(d => ({id: d.id, ...d.data()}));
      emit();
    }, e => {
      if (gen !== authGen) return;
      C.err = nice(e);
      emit();
    }));
  } else {
    C.invIn = [];
  }

  unsubs.push(onSnapshot(query(collection(db, 'invites'), where('fromUid', '==', u.uid)), s => {
    if (gen !== authGen) return;
    C.invOut = s.docs.map(d => ({id: d.id, ...d.data()}));
    finishInvites();
    emit();
  }, e => {
    if (gen !== authGen) return;
    C.err = nice(e);
    emit();
  }));
}

async function onSignedIn(u, gen) {
  const last = localStorage.getItem('bloom_uid');
  const switchedAccount = !!(last && last !== u.uid);

  if (switchedAccount) {
    wipeLocal();
    sessionStorage.removeItem('bloom_restored_uid');
    sessionStorage.removeItem('bloom_wiped_uid');
  }
  localStorage.setItem('bloom_uid', u.uid);

  try {
    const k = 'bloom1';
    const s = JSON.parse(localStorage.getItem(k) || '{}');
    if (!s.name && u.displayName) {
      s.name = u.displayName;
      localStorage.setItem(k, JSON.stringify(s));
    }
  } catch (e) {}

  try {
    const b = await getDoc(doc(db, 'backups', u.uid));
    if (gen !== authGen) return;
    const remoteObj = b.exists() ? parseBackup(b.data().data) : null;
    const remoteNonEmpty = !!(remoteObj && !isDataEmpty(remoteObj));
    hasRemoteBackup = remoteNonEmpty;
    const localEmpty = isDataEmpty(localMap());

    if (remoteNonEmpty && localEmpty && sessionStorage.getItem('bloom_restored_uid') !== u.uid) {
      restoreData(b.data().data);
      sessionStorage.setItem('bloom_restored_uid', u.uid);
      location.reload();
      return;
    }

    if (switchedAccount && !remoteNonEmpty && sessionStorage.getItem('bloom_wiped_uid') !== u.uid) {
      sessionStorage.setItem('bloom_wiped_uid', u.uid);
      location.reload();
      return;
    }

    if (!last && remoteNonEmpty && !localEmpty) {
      // Guest data exists locally while the account already has a cloud backup.
      // Pause auto-backup so we never silently overwrite the cloud backup.
      C.backupConflict = true;
    } else if (remoteNonEmpty) {
      const remoteSorted = JSON.stringify(sortKeys(remoteObj));
      if (remoteSorted === snapshot()) lastBk = remoteSorted;
    }
    if (b.exists() && b.data().at) {
      const at = b.data().at;
      C.lastBackupAt = at.toDate ? at.toDate().getTime() : (typeof at === 'number' ? at : null);
    }

    sessionStorage.removeItem('bloom_restored_uid');
    sessionStorage.removeItem('bloom_wiped_uid');
  } catch (e) {
    if (gen !== authGen) return;
    C.err = nice(e);
  }

  if (gen !== authGen) return;
  C.syncReady = true;
  listen(u, gen);
}

if (!C.configured) {
  C.ready = true;
  setTimeout(emit, 0);
} else {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  window.addEventListener('appinstalled', () => recordInstall('appinstalled'));
  if (isStandalone()) setTimeout(() => recordInstall('standalone'), 1500);
  onAuthStateChanged(auth, async u => {
    const gen = ++authGen;
    clearListeners();
    lastCard = '';
    lastBk = '';
    hasRemoteBackup = false;
    C.backupConflict = false;
    C.syncReady = false;
    C.err = '';
    if (!u) {
      C.user = null;
      C.isAdmin = false;
      C.ready = true;
      emit();
      return;
    }
    const mail = normEmail(u.email);
    const adminMail = normEmail(ADMIN_EMAIL);
    let verified = !!u.emailVerified;
    if (!verified && mail && adminMail && mail === adminMail) {
      try {
        await reload(u);
        if (u.emailVerified) {
          await u.getIdToken(true);
          verified = true;
        }
      } catch (e) {}
    }
    if (gen !== authGen) return;
    C.user = {
      uid: u.uid,
      email: u.email || '',
      name: u.displayName || '',
      photoURL: u.photoURL || '',
      emailVerified: verified
    };
    C.isAdmin = !!(verified && mail && adminMail && mail === adminMail);
    C.ready = true;
    localStorage.removeItem('bloom_guest');
    emit();
    await onSignedIn(u, gen);
    if (gen === authGen) emit();
  });
}

// ---- account ----
C.signUp = (name, email, pw) => run(async () => {
  name = (name || '').trim().slice(0, 100);
  email = (email || '').trim();
  if (!isEmail(normEmail(email))) throw new Error('Enter a valid email address.');
  if (!pw || pw.length < 6) throw new Error('Use a password with at least 6 characters.');
  const r = await createUserWithEmailAndPassword(auth, email, pw);
  if (name) {
    await updateProfile(r.user, {displayName: name});
    if (C.user && C.user.uid === r.user.uid) C.user.name = name;
  }
  await setDoc(doc(db, 'users', r.user.uid), {
    email: r.user.email || email,
    emailLower: normEmail(r.user.email || email),
    name: name || ''
  }, {merge: true});
  syncDirectory(r.user, name);
  if (name) {
    try {
      const s = JSON.parse(localStorage.getItem('bloom1') || '{}');
      s.name = name;
      localStorage.setItem('bloom1', JSON.stringify(s));
    } catch (e) {}
  }
  try {
    await sendEmailVerification(r.user);
    C.msg = 'Account created! Please check your email to verify your address before connecting with a partner.';
  } catch (e) {
    C.msg = 'Account created! Verify your email from the Partner tab to connect with a partner.';
  }
});

C.signIn = (email, pw) => run(async () => {
  email = (email || '').trim();
  if (!isEmail(normEmail(email))) throw new Error('Enter a valid email address.');
  if (!pw) throw new Error('Enter your password.');
  await signInWithEmailAndPassword(auth, email, pw);
});

C.google = () => run(() => signInWithPopup(auth, new GoogleAuthProvider()));

C.signOut = () => run(async () => {
  if (C.user && C.syncReady && !C.backupConflict && !isDataEmpty(localMap())) {
    try { await C.backup(false); } catch (e) {}
  }
  ++authGen;
  clearListeners();
  lastCard = '';
  lastBk = '';
  hasRemoteBackup = false;
  C.backupConflict = false;
  C.syncReady = false;
  C.notice = '';
  wipeLocal();
  localStorage.removeItem('bloom_uid');
  localStorage.removeItem('bloom_guest');
  sessionStorage.removeItem('bloom_restored_uid');
  sessionStorage.removeItem('bloom_wiped_uid');
  await signOut(auth);
  C.user = null;
  location.reload();
});

C.reset = email => run(async () => {
  email = (email || '').trim();
  if (!isEmail(normEmail(email))) throw new Error('Type a valid email first, then press Forgot password.');
  await sendPasswordResetEmail(auth, email);
  C.msg = 'Password reset email sent. Check your inbox and spam.';
});

C.sendVerification = () => run(async () => {
  if (!auth || !auth.currentUser) throw new Error('Sign in first.');
  await sendEmailVerification(auth.currentUser);
  C.msg = 'Verification email sent. Check your inbox and spam folder.';
});

C.refreshVerification = () => run(async () => {
  if (!auth || !auth.currentUser) throw new Error('Sign in first.');
  await reload(auth.currentUser);
  await auth.currentUser.getIdToken(true);
  const verified = !!auth.currentUser.emailVerified;
  if (C.user) {
    C.user.emailVerified = verified;
    const mail = normEmail(C.user.email);
    const adminMail = normEmail(ADMIN_EMAIL);
    C.isAdmin = !!(verified && mail && adminMail && mail === adminMail);
  }
  if (verified) {
    const gen = ++authGen;
    unsubs.forEach(f => f());
    unsubs = [];
    listen(auth.currentUser, gen);
    C.msg = 'Email verified! You can now send and accept partner invites.';
  } else {
    throw new Error('Email is not verified yet. Open the link in your inbox, then tap "I verified".');
  }
});

C.sendFeedback = payload => run(async () => {
  if (!C.configured || !db) throw new Error('Cloud feedback is unavailable right now.');
  const allowed = new Set(['bug', 'idea', 'love', 'other']);
  const type = allowed.has(payload && payload.type) ? payload.type : 'other';
  const message = String((payload && payload.message) || '').trim();
  if (!message) throw new Error('Write a short message before sending.');
  if (message.length > 1000) throw new Error('Feedback can be at most 1000 characters.');
  const name = C.user
    ? String(C.user.name || (C.user.email ? C.user.email.split('@')[0] : '') || 'User').trim().slice(0, 60)
    : 'Guest';
  const page = String((payload && payload.page) || 'home').slice(0, 40);
  const platform = detectPlatform();
  await addDoc(collection(db, 'feedback'), {
    type,
    message,
    name: name || 'Guest',
    page,
    platform: VALID_PLATFORMS.has(platform) ? platform : 'web',
    at: serverTimestamp()
  });
  C.msg = 'Thank you! Your feedback has been sent.';
});

C.dismissNotice = () => {
  C.notice = '';
  C.msg = '';
  C.err = '';
  emit();
};

// ---- partner ----
C.invite = email => run(async () => {
  if (!C.user) throw new Error('Sign in first.');
  if (!C.user.emailVerified) throw new Error('Please verify your email address before sending partner invites.');
  const myEmail = normEmail(C.user.email);
  if (!myEmail) throw new Error('Your account needs an email address to send invites.');
  const toEmail = normEmail(email);
  if (!isEmail(toEmail)) throw new Error('Enter a valid email address for your partner.');
  if (toEmail === myEmail) throw new Error('Enter your partner’s email (not your own).');
  if (C.pair && C.pair.active) throw new Error('Disconnect from your current partner before inviting someone else.');
  if (C.invIn.some(i => normEmail(i.fromEmail) === toEmail)) {
    throw new Error('This person has already invited you. Accept their invite below.');
  }

  const invId = inviteIdFor(C.user.uid, toEmail);
  const invRef = doc(db, 'invites', invId);
  const existing = await getDoc(invRef);
  if (existing.exists()) {
    const st = existing.data().status;
    if (st === 'pending') throw new Error('You already have a pending invite sent to that email.');
    if (st === 'accepted') throw new Error('You are already connected with that email.');
  }

  await setDoc(invRef, {
    fromUid: C.user.uid,
    fromName: (C.user.name || C.user.email || 'Partner').slice(0, 100),
    fromEmail: myEmail,
    toEmail,
    status: 'pending',
    at: serverTimestamp()
  });
  C.msg = `Invite sent to ${toEmail}.`;
});

C.cancelInvite = inv => run(async () => {
  if (!C.user || !inv || !inv.id) return;
  if (inv.fromUid !== C.user.uid || inv.status !== 'pending') throw new Error('Only pending invites you sent can be cancelled.');
  await deleteDoc(doc(db, 'invites', inv.id));
  C.msg = 'Invite cancelled.';
});

C.accept = inv => run(async () => {
  if (!C.user || !inv || !inv.id) return;
  if (!C.user.emailVerified) throw new Error('Please verify your email address before accepting partner invites.');
  const myEmail = normEmail(C.user.email);
  if (inv.status !== 'pending') throw new Error('This invite is no longer pending.');
  if (normEmail(inv.toEmail) !== myEmail) throw new Error('This invite is not addressed to your account.');
  if (inv.fromUid === C.user.uid) throw new Error('You cannot accept your own invite.');
  if (C.pair && C.pair.active) throw new Error('Disconnect from your current partner before accepting another invite.');

  const myName = (C.user.name || C.user.email || 'Partner').slice(0, 100);
  const partnerName = (inv.fromName || inv.fromEmail || 'Partner').slice(0, 100);
  const pid = pairIdFor(inv.fromUid, C.user.uid);
  const pairRef = doc(db, 'pairs', pid);
  const invRef = doc(db, 'invites', inv.id);
  const myUserRef = doc(db, 'users', C.user.uid);
  const pairSnap = await getDoc(pairRef);

  const batch = writeBatch(db);
  if (!pairSnap.exists()) {
    batch.set(pairRef, {
      members: [inv.fromUid, C.user.uid].sort(),
      names: {[inv.fromUid]: partnerName, [C.user.uid]: myName},
      inviteId: inv.id,
      active: true,
      at: serverTimestamp()
    });
  } else if (pairSnap.data().active === false) {
    batch.update(pairRef, {
      names: {[inv.fromUid]: partnerName, [C.user.uid]: myName},
      inviteId: inv.id,
      active: true,
      at: serverTimestamp(),
      endedBy: null,
      endedAt: null
    });
  } else {
    throw new Error('You are already connected with this partner.');
  }

  batch.update(invRef, {
    status: 'accepted',
    pairId: pid,
    acceptedBy: C.user.uid,
    acceptedByName: myName
  });
  batch.set(myUserRef, {
    pairId: pid,
    partnerUid: inv.fromUid,
    partnerName
  }, {merge: true});

  await batch.commit();
  C.notice = '';
  C.msg = `Connected with ${partnerName}!`;
});

C.decline = inv => run(async () => {
  if (!C.user || !inv || !inv.id) return;
  if (!C.user.emailVerified) throw new Error('Please verify your email address before declining partner invites.');
  if (inv.status !== 'pending') throw new Error('This invite is no longer pending.');
  if (normEmail(inv.toEmail) !== normEmail(C.user.email)) throw new Error('This invite is not addressed to your account.');
  await updateDoc(doc(db, 'invites', inv.id), {status: 'declined'});
  C.msg = 'Invite declined.';
});

C.unpair = () => run(async () => {
  if (!C.user) return;
  unpairing = true;
  detachPairData();
  try {
    const pid = (C.me && C.me.pairId) || (C.pair && C.pair.id);
    const batch = writeBatch(db);
    if (pid) {
      const pairRef = doc(db, 'pairs', pid);
      const pairSnap = await getDoc(pairRef);
      if (pairSnap.exists() && pairSnap.data().active !== false) {
        const pd = pairSnap.data();
        batch.update(pairRef, {
          active: false,
          endedBy: C.user.uid,
          endedAt: serverTimestamp()
        });
        if (pd.inviteId) {
          const invRef = doc(db, 'invites', pd.inviteId);
          const invSnap = await getDoc(invRef);
          if (invSnap.exists() && invSnap.data().status === 'accepted') {
            batch.update(invRef, {
              status: 'ended',
              endedBy: C.user.uid,
              endedAt: serverTimestamp()
            });
          }
        }
      }
    }
    batch.set(doc(db, 'users', C.user.uid), {
      pairId: null,
      partnerUid: null,
      partnerName: null
    }, {merge: true});
    await batch.commit();
    detachPair();
    C.notice = '';
    C.msg = 'Disconnected from your partner.';
  } finally {
    unpairing = false;
  }
});

C.comment = text => run(async () => {
  if (!C.user) throw new Error('Sign in first.');
  if (!C.pair || !C.pair.active) throw new Error('Connect with a partner before sending comments.');
  const pid = C.pair.id;
  text = (text || '').trim();
  if (!text) throw new Error('Write a message before sending.');
  if (text.length > 500) throw new Error('Comments can be at most 500 characters.');
  await addDoc(collection(db, 'pairs', pid, 'comments'), {
    uid: C.user.uid,
    name: (C.user.name || C.user.email || 'Partner').slice(0, 100),
    text,
    at: serverTimestamp(),
    reactions: {}
  });
});

C.react = async (id, emoji) => {
  try {
    if (!C.user || !C.pair || !C.pair.active || !id) return;
    if (typeof emoji !== 'string' || !emoji || emoji.length > 16 || utf8Bytes(emoji) > 32) return;
    const cm = C.comments.find(x => x.id === id);
    if (!cm) return;
    const already = !!(cm.reactions && cm.reactions[C.user.uid] === emoji);
    await updateDoc(doc(db, 'pairs', C.pair.id, 'comments', id), {
      [`reactions.${C.user.uid}`]: already ? deleteField() : emoji
    });
  } catch (e) {
    C.err = nice(e);
    emit();
  }
};

// ---- my stats card (readable only by owner or verified active partner) ----
C.pushCard = async card => {
  if (!C.user || !db || !C.syncReady || !card) return false;
  const clean = {
    v: clamp(card.v || 1, 1, 10),
    name: String(card.name || C.user.name || 'Bloom').slice(0, 100),
    streak: clamp(card.streak, 0, 10000),
    today: clamp(card.today, 0, 100),
    week: clamp(card.week, 0, 10000),
    goal: String(card.goal || '').slice(0, 300),
    goalPct: clamp(card.goalPct, 0, 100),
    xp: clamp(card.xp, 0, 10000000),
    stage: String(card.stage || 'Seed').slice(0, 40),
    mood: String(card.mood || '').slice(0, 40),
    status: String(card.status || '').slice(0, 120)
  };
  const s = JSON.stringify(clean);
  if (s === lastCard) return true;
  lastCard = s;
  try {
    await setDoc(doc(db, 'cards', C.user.uid), {...clean, uid: C.user.uid, at: serverTimestamp()});
    C.lastCardAt = Date.now();
    return true;
  } catch (e) {
    lastCard = '';
    return false;
  }
};

// ---- backup of everything on this device ----
async function doBackup(force) {
  if (!C.user || !db || !C.syncReady) return false;
  if (!force && C.backupConflict) return false;

  const map = localMap();
  const empty = isDataEmpty(map);
  if (empty && hasRemoteBackup) {
    if (force) {
      C.err = 'Cannot overwrite your existing cloud backup with empty local data.';
      emit();
    }
    return false;
  }
  if (empty && !force) return false;

  const s = JSON.stringify(sortKeys(map));
  if (!force && s === lastBk) return true;
  if (utf8Bytes(s) > 900000) {
    if (force) {
      C.err = 'Your backup is too large to save to the cloud (over 900 KB).';
      emit();
    }
    return false;
  }

  try {
    await setDoc(doc(db, 'backups', C.user.uid), {data: s, at: serverTimestamp()});
    lastBk = s;
    C.lastBackupAt = Date.now();
    if (!empty) hasRemoteBackup = true;
    if (force) C.backupConflict = false;
    emit();
    return true;
  } catch (e) {
    C.err = nice(e);
    emit();
    return false;
  }
}

C.backup = force => {
  if (!C.user || !db || !C.syncReady) return Promise.resolve(false);
  if (backupInFlight) {
    backupPending = true;
    if (force) backupPendingForce = true;
    return backupInFlight;
  }
  backupInFlight = (async () => {
    let res = await doBackup(!!force);
    while (backupPending) {
      const nextForce = backupPendingForce;
      backupPending = false;
      backupPendingForce = false;
      res = await doBackup(nextForce);
    }
    return res;
  })().finally(() => {
    backupInFlight = null;
  });
  return backupInFlight;
};

C.restore = async () => {
  if (!C.user || !db) return;
  try {
    const b = await getDoc(doc(db, 'backups', C.user.uid));
    if (!b.exists()) {
      C.err = 'No backup saved yet.';
      emit();
      return;
    }
    restoreData(b.data().data);
    localStorage.setItem('bloom_uid', C.user.uid);
    C.backupConflict = false;
    sessionStorage.setItem('bloom_restored_uid', C.user.uid);
    location.reload();
  } catch (e) {
    C.err = nice(e);
    emit();
  }
};

}
