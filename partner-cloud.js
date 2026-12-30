/* Bloom partner + login add-on. Loaded AFTER the main script, so index.html needs only a module loader. */
(function(){
if (window.__bloomPartnerCloudLoaded) return;
window.__bloomPartnerCloudLoaded = true;

const __oldPartner=window.partnerHTML;
function partnerOffline(){return __oldPartner?__oldPartner():''}

const st=document.createElement('style');
st.textContent=`[hidden]{display:none!important}
.authwrap{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(10,8,18,.8);backdrop-filter:blur(8px)}
.authcard{width:min(380px,92vw);padding:26px;display:flex;flex-direction:column;gap:10px}
.authcard h2{font:400 36px Georgia,serif;margin:0}.authcard .sub{margin:0 0 4px}
.atabs{display:flex;gap:6px}.atabs button{flex:1;padding:8px;border-radius:12px;border:1px solid var(--line);background:none;color:var(--mu);cursor:pointer;font:inherit}.atabs button.on{background:rgba(255,255,255,.12);color:var(--tx)}
.authcard input{background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:12px;color:var(--tx);padding:11px 12px;font:inherit}
.authcard .lnk{background:none;border:0;color:var(--mu);font-size:13px;padding:2px}
.aerr{color:#ff9b9b;font-size:12px;margin:4px 0 0;min-height:14px}
.aok{color:#9ce6b8;font-size:12px;margin:4px 0 0;min-height:14px}
.anotice{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:12px;background:rgba(255,224,138,.12);border:1px solid rgba(255,224,138,.35);font-size:13px;margin-top:8px}

/* Enhanced Partner layout */
.pfull{grid-column:1/-1}
.couplec{background:linear-gradient(145deg,rgba(255,155,196,.24),rgba(124,140,240,.2) 55%,rgba(46,42,60,.75))!important;border-color:rgba(255,190,220,.32)!important}
.cpl{display:grid;grid-template-columns:minmax(220px,330px) 1fr;gap:26px;align-items:center}
.couple{width:100%;aspect-ratio:4/3;height:auto;object-fit:cover;object-position:center;border-radius:22px;display:block;border:1px solid rgba(255,214,234,.22);box-shadow:0 14px 36px rgba(0,0,0,.42),0 0 28px rgba(150,130,240,.16)}
.cpt h3{font-size:30px;margin:4px 0 6px}
.cpl-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px}
.plive{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;background:rgba(156,230,184,.16);border:1px solid rgba(156,230,184,.45);color:#c2f5d4}
.plive i{width:7px;height:7px;border-radius:50%;background:#7ef0aa;box-shadow:0 0 8px #7ef0aa;animation:ppulse 2s ease-in-out infinite}
@keyframes ppulse{50%{opacity:.4;transform:scale(.85)}}
.pdays{display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;font-size:11px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff}
.ptog{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 0}
.ptog div{border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 12px;background:rgba(14,12,26,.34)}
.ptog small{display:block;font-size:10px;color:rgba(255,255,255,.72);letter-spacing:.1em;text-transform:uppercase}
.ptog b{font:400 22px Georgia,serif;color:#fff}

.pgrid{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start}
.pcol{display:flex;flex-direction:column;gap:18px;min-width:0}
.pcard-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.pbadge{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);font-size:12px;color:var(--tx)}
.pstatus-pill{display:inline-flex;align-items:center;gap:6px;margin:6px 0 2px;padding:6px 12px;border-radius:12px;background:rgba(255,175,205,.12);border:1px solid rgba(255,175,205,.25);font-size:13px;color:#ffe6ef}
.pstatus-pick{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 8px}
.pstatus-pick button{font-size:12px;padding:5px 10px}
.pstatus-pick button.on{background:rgba(214,204,240,.28);border-color:rgba(214,204,240,.6);color:#fff}
.pmeta{font-size:11px;color:var(--mu);margin-top:8px}

/* Comparison */
.pcheer{margin:10px 0 4px;padding:8px 12px;border-radius:12px;background:rgba(124,140,240,.14);border:1px solid rgba(124,140,240,.28);font-size:12.5px;color:#e6e2ff}
.vs,.vsh{display:grid;grid-template-columns:108px 1fr 1fr;gap:10px;align-items:center;margin-top:10px;font-size:13px}.vsh{color:var(--mu);font-size:12px}
.vb{position:relative;height:24px;border-radius:12px;background:rgba(255,255,255,.09);overflow:hidden}
.vb i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#8d9cf5,#b8a8e8);border-radius:12px;transition:width .4s ease}
.vb.p i{background:linear-gradient(90deg,#f48fb1,#ffd0e0)}
.vb.lead{box-shadow:0 0 0 1px rgba(255,255,255,.32)}
.vb b{position:relative;padding-left:10px;font-size:12px;line-height:24px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.4)}

/* Chat */
.cml{max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin:10px 0;padding-right:4px}
.cmdate{align-self:center;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);background:rgba(255,255,255,.07);padding:3px 10px;border-radius:999px;margin:6px 0 2px}
.cmb{align-self:flex-start;max-width:82%;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.1);border-radius:16px 16px 16px 4px;padding:9px 13px}
.cmb.me{align-self:flex-end;background:linear-gradient(145deg,rgba(124,140,240,.46),rgba(154,132,226,.38));border-color:rgba(180,190,255,.28);border-radius:16px 16px 4px 16px}
.cmb b{display:block;font-size:11px;color:var(--ac);margin-bottom:2px}.cmb small{display:block;color:rgba(255,255,255,.62);font-size:10px;margin-top:3px}
.cmb.big span{font-size:34px;line-height:1.2}
.cmb .rxs{display:flex;gap:4px;margin-top:5px;flex-wrap:wrap}
.cmb .rx{background:rgba(255,255,255,.08);border:0;border-radius:999px;padding:2px 8px;font-size:12px;cursor:pointer;opacity:.45;transition:opacity .15s,transform .15s}
.cmb:hover .rx,.cmb .rx.has{opacity:1}.cmb .rx:hover{transform:scale(1.08)}.cmb .rx.on{background:rgba(255,255,255,.32)}.cmb .rx i{font-style:normal;font-size:10px;margin-left:3px}
.stks{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.stk{font-size:12px;padding:5px 10px}
.emo{display:flex;gap:3px;flex-wrap:wrap;margin:6px 0;padding:6px;border-radius:14px;background:rgba(0,0,0,.2);border:1px solid var(--line)}
.emo button{background:none;border:0;font-size:20px;cursor:pointer;border-radius:10px;padding:4px 6px}.emo button:hover{background:rgba(255,255,255,.14)}
.cmfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:11px;color:var(--mu)}
.cmcnt.warn{color:#ffd27a}
.pact-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}
.pchip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;background:rgba(255,255,255,.08);color:var(--ac)}
.popt{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:var(--ac)}
#pvs,#pmystat{display:contents}

/* Partner tab friendly-rivalry arena backdrop */
#pbg{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity .45s ease;overflow:hidden;background:radial-gradient(620px 460px at 14% 48%,rgba(108,128,255,.32),transparent 70%),radial-gradient(620px 460px at 86% 48%,rgba(244,114,182,.3),transparent 70%),linear-gradient(125deg,#0f1328 0%,#1a1428 48%,#251226 100%)}
#pbg svg{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:.55}
#pbg .vsspk{transform-box:fill-box;transform-origin:center;animation:vspulse 2.4s ease-in-out infinite}
@keyframes vspulse{50%{transform:scale(1.12);opacity:.95}}
body.tab-partner #pbg{opacity:1}
body.tab-partner::before{opacity:0}
body.tab-partner .app{position:relative;z-index:2}

@media (max-width:960px){.pgrid{grid-template-columns:1fr}.ptog{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:760px){.cpl{grid-template-columns:1fr}.ptog{grid-template-columns:1fr 1fr 1fr}.vs,.vsh{grid-template-columns:88px 1fr 1fr;gap:6px}}
@media (prefers-reduced-motion:reduce){.plive i,#pbg .vsspk{animation:none}}
`;
document.head.appendChild(st);

if (!$('pbg')) {
  document.body.insertAdjacentHTML('afterbegin',`<div id="pbg" aria-hidden="true"><svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="rvL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8da2ff" stop-opacity=".55"/><stop offset="1" stop-color="#4c5ec4" stop-opacity=".2"/></linearGradient>
    <linearGradient id="rvR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fbe" stop-opacity=".55"/><stop offset="1" stop-color="#b84a80" stop-opacity=".2"/></linearGradient>
    <radialGradient id="rvG"><stop offset="0" stop-color="#fff4c4" stop-opacity=".75"/><stop offset=".45" stop-color="#d6ccf0" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <g stroke="rgba(160,175,255,.16)" stroke-width="2"><line x1="0" y1="210" x2="640" y2="410"/><line x1="0" y1="360" x2="610" y2="440"/><line x1="0" y1="530" x2="590" y2="470"/><line x1="0" y1="700" x2="640" y2="510"/></g>
  <g stroke="rgba(255,150,200,.16)" stroke-width="2"><line x1="1440" y1="210" x2="800" y2="410"/><line x1="1440" y1="360" x2="830" y2="440"/><line x1="1440" y1="530" x2="850" y2="470"/><line x1="1440" y1="700" x2="800" y2="510"/></g>
  <path d="M720 0L688 380L738 408L678 650L752 438L706 406L748 0Z" fill="rgba(255,235,190,.09)"/>
  <circle cx="720" cy="445" r="240" fill="url(#rvG)"/>
  <g class="vsspk">
    <path d="M720 355L734 426L805 445L734 464L720 535L706 464L635 445L706 426Z" fill="rgba(255,244,200,.16)" stroke="rgba(255,244,200,.38)" stroke-width="2"/>
    <text x="720" y="458" text-anchor="middle" font-family="Georgia,serif" font-size="54" font-weight="700" letter-spacing="4" fill="rgba(255,248,230,.28)">VS</text>
  </g>
  <!-- Left rival (indigo aura, lunging forward to compete) -->
  <g transform="translate(150 215)" fill="url(#rvL)">
    <ellipse cx="195" cy="565" rx="185" ry="26" fill="rgba(124,140,240,.2)"/>
    <circle cx="238" cy="112" r="50"/>
    <path d="M210 158Q255 150 296 188L378 262Q395 280 375 300Q356 314 338 296L278 240L260 328L352 444Q368 468 345 488Q324 504 304 480L214 378L152 482Q136 508 110 494Q86 480 100 452L172 326L146 250L86 296Q62 312 48 290Q36 268 58 250L156 172Q182 156 210 158Z"/>
    <path d="M366 258L486 226L470 250L382 288Z" fill="rgba(170,190,255,.32)"/>
  </g>
  <!-- Right rival (rose aura, lunging forward to compete) -->
  <g transform="translate(1290 215) scale(-1 1)" fill="url(#rvR)">
    <ellipse cx="195" cy="565" rx="185" ry="26" fill="rgba(244,114,182,.2)"/>
    <circle cx="238" cy="112" r="48"/>
    <path d="M206 86Q152 74 128 134Q170 112 204 120Z"/>
    <path d="M210 158Q255 150 296 188L378 262Q395 280 375 300Q356 314 338 296L278 240L260 328L352 444Q368 468 345 488Q324 504 304 480L214 378L152 482Q136 508 110 494Q86 480 100 452L172 326L146 250L86 296Q62 312 48 290Q36 268 58 250L156 172Q182 156 210 158Z"/>
    <path d="M366 258L486 226L470 250L382 288Z" fill="rgba(255,175,212,.32)"/>
  </g>
  <g fill="rgba(255,244,210,.35)"><circle cx="600" cy="310" r="3"/><circle cx="842" cy="322" r="3.5"/><circle cx="655" cy="565" r="2.8"/><circle cx="792" cy="575" r="3"/><circle cx="520" cy="405" r="2.5"/><circle cx="924" cy="395" r="2.5"/></g>
  </svg></div>`);
}

if (!$('auth')) {
  document.body.insertAdjacentHTML('beforeend',`<div id="auth" class="authwrap" hidden><div class="glass authcard"><h2>Bloom</h2><p class="sub">Sign in to back up your planner across devices. Partner sharing is completely optional.</p><div class="atabs"><button data-au="in" class="on">Sign in</button><button data-au="up">Create account</button></div><input id="au_name" placeholder="Your name" autocomplete="name" hidden><input id="au_email" type="email" placeholder="Email" autocomplete="email"><input id="au_pw" type="password" placeholder="Password (min 6 characters)" autocomplete="current-password"><button class="sw wadd" data-au="go">Sign in</button><button class="sw" data-au="google">Continue with Google</button><button class="sw lnk" data-au="reset">Forgot password?</button><button class="sw lnk" data-au="guest">Continue without an account</button><p id="au_err" class="aerr"></p></div></div>`);
}

function coupleSVG(){return `<img class='couple' src='partner-hero.jpg' alt='Two friendly rivals facing each other under a starry twilight sky' decoding='async'>`}

const PEMO=['\ud83d\ude0a','\ud83d\ude0d','\ud83e\udd70','\ud83d\ude18','\ud83e\udd17','\ud83d\ude02','\ud83d\ude2d','\ud83e\udd79','\ud83d\udcaa','\ud83d\udd25','\ud83c\udf89','\u2728','\u2764\ufe0f','\ud83c\udf38','\u2615','\ud83c\udf19'];
const PSTK=['\u2764\ufe0f Proud of you!','\ud83d\udcaa You can do it!','\ud83e\udd17 Virtual hug','\u2615 Take a break?','\ud83c\udf19 Good night','\u2600\ufe0f Good morning','\ud83c\udf89 So proud!'];
const PRX=['\u2764\ufe0f','\ud83d\udc4d','\ud83d\ude02','\ud83d\udd25','\ud83e\udd79'];
const PSTATUS=['\ud83d\udcda Studying','\ud83d\udcbb Working','\u2615 On a break','\ud83c\udfc3\u200d\u2640\ufe0f Moving','\ud83c\udf19 Winding down','\u2728 Feeling great'];
const STAGE_EMO={Seed:'\ud83c\udf30',Sprout:'\ud83c\udf31',Seedling:'\ud83c\udf3f','Young tree':'\ud83c\udf33',Blooming:'\ud83c\udf38','Snow guardian':'\u2744\ufe0f'};

let pKey='';
let emoOpen=false;

const partnerNameOf = C => {
  const pu = C && C.me && C.me.partnerUid;
  return (C && C.pair && C.pair.names && pu && C.pair.names[pu]) || (C && C.me && C.me.partnerName) || 'Partner';
};
const isPaired = C => !!(C && C.pair && C.pair.active);

const ago = ts => {
  if (!ts) return 'Not yet';
  const ms = ts.toDate ? ts.toDate().getTime() : (typeof ts === 'number' ? ts : Date.parse(ts));
  if (!ms || isNaN(ms)) return 'Just now';
  const sec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (sec < 45) return 'Just now';
  if (sec < 3600) return Math.floor(sec / 60) + 'm ago';
  if (sec < 86400) return Math.floor(sec / 3600) + 'h ago';
  const d = Math.floor(sec / 86400);
  return d === 1 ? 'Yesterday' : d + 'd ago';
};

const daysSince = ts => {
  if (!ts) return 1;
  const ms = ts.toDate ? ts.toDate().getTime() : (typeof ts === 'number' ? ts : Date.parse(ts));
  if (!ms || isNaN(ms)) return 1;
  return Math.max(1, Math.floor((Date.now() - ms) / 86400000) + 1);
};

const myNameOf = () => {
  const C = window.Cloud;
  if (C && C.user) return String(C.user.name || (C.user.email ? C.user.email.split('@')[0] : '') || S.name || '').trim() || 'Guest';
  const n = String(S.name || '').trim();
  return (!n || /^sanvi\b/i.test(n)) ? 'Guest' : n;
};

const myCardEnriched = () => {
  let c = {v:1,name:myNameOf(),streak:0,today:0,week:0,goal:'',goalPct:0,xp:0,stage:'Seed'};
  try { c = Object.assign(c, myCard()); } catch (e) {}
  const moodEmo = (typeof D !== 'undefined' && D && D.mood >= 0 && typeof MOODS !== 'undefined' && MOODS[D.mood]) ? MOODS[D.mood] : '';
  c.mood = moodEmo;
  c.status = String(S.pstatus || '').slice(0, 120);
  return c;
};

const pState = () => {
  const C = window.Cloud;
  if (!C) return 'x';
  return [
    C.configured,
    !!C.user,
    C.user ? (C.user.name || '') : '',
    !!(C.user && C.user.emailVerified),
    isPaired(C),
    C.pair ? C.pair.id : '',
    C.invIn.map(i => i.id + ':' + i.status).join(','),
    C.invOut.map(i => i.id + ':' + i.status).join(','),
    !!C.backupConflict,
    C.notice || ''
  ].join('|');
};

function pTiles(c){
  return [
    ['Streak',(c.streak||0)+' days'],
    ['Today',(c.today||0)+'%'],
    ['This week',c.week||0],
    ['Goal',(c.goalPct||0)+'%'],
    ['Companion',(STAGE_EMO[c.stage]||'')+' '+(c.stage||'Seed')],
    ['XP',c.xp||0]
  ].map(t=>`<div class='tl2'><small>${t[0]}</small><b>${esc(String(t[1]))}</b></div>`).join('');
}

function pComments(){
  const C=window.Cloud,uid=C&&C.user&&C.user.uid;
  if(!C||!C.comments.length)return `<p class='mu' style='margin:14px 0'>No comments yet. Send a quick cheer or tap a sticker below.</p>`;
  const todayKey=new Date().toDateString();
  const yestKey=new Date(Date.now()-86400000).toDateString();
  let lastDay='';
  return C.comments.map(c=>{
    const mine=c.uid===uid;
    const d=c.at&&c.at.toDate?c.at.toDate():null;
    const dk=d?d.toDateString():'';
    let sep='';
    if(dk&&dk!==lastDay){
      lastDay=dk;
      const lbl=dk===todayKey?'Today':dk===yestKey?'Yesterday':d.toLocaleDateString([],{day:'numeric',month:'short'});
      sep=`<div class='cmdate'>${esc(lbl)}</div>`;
    }
    const tm=d?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
    const big=/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(c.text||'');
    const rx=c.reactions||{},cnt={};
    Object.values(rx).forEach(e=>{cnt[e]=(cnt[e]||0)+1});
    const my=rx[uid];
    return `${sep}<div class='cmb${mine?' me':''}${big?' big':''}'><b>${mine?'You':esc(c.name||'Partner')}</b><span>${esc(c.text||'')}</span><div class='rxs'>${PRX.map(e=>`<button class='rx${my===e?' on':''}${cnt[e]?' has':''}' data-cl='rx' data-id='${esc(c.id)}' data-e='${esc(e)}'>${e}${cnt[e]?`<i>${cnt[e]}</i>`:''}</button>`).join('')}</div><small>${esc(tm)}</small></div>`;
  }).join('');
}

function pVs(){
  const C=window.Cloud,pc=C&&C.partnerCard;
  if(!pc||!isPaired(C))return '';
  const pn=partnerNameOf(C);
  const m=myCardEnriched();
  let cheer='Keep showing up together — small steps add up fast!';
  if((m.today||0)>=70&&(pc.today||0)>=70) cheer='Both of you are crushing today! \u2728';
  else if((m.streak||0)>=3&&(pc.streak||0)>=3) cheer=`${m.streak + pc.streak} combined streak days — unstoppable team! \ud83d\udd25`;
  else if((pc.today||0)>(m.today||0)) cheer=`${pn} is slightly ahead today — go finish one task! \ud83d\udcaa`;
  else if((m.today||0)>(pc.today||0)) cheer=`You\u2019re leading today — send ${pn} a little cheer! \u2764\ufe0f`;
  const row=(l,a,b,max,u)=>{
    const av=+a||0,bv=+b||0;
    return `<div class='vs'><span>${l}</span><div class='vb${av>bv?' lead':''}'><i style='width:${Math.min(100,av/max*100)}%'></i><b>${av}${u}</b></div><div class='vb p${bv>av?' lead':''}'><i style='width:${Math.min(100,bv/max*100)}%'></i><b>${bv}${u}</b></div></div>`;
  };
  return `<div class='glass card'><small>Side by side</small><h3 style='margin:4px 0 2px'>You vs ${esc(pn)}</h3><div class='pcheer'>${esc(cheer)}</div><div class='vsh'><span></span><b>You</b><b>${esc(pn)}</b></div>${row('Today',m.today,pc.today,100,'%')}${row('Streak',m.streak,pc.streak,Math.max(7,m.streak||0,pc.streak||0),' d')}${row('This week',m.week,pc.week,Math.max(10,m.week||0,pc.week||0),'')}${row('Goal',m.goalPct,pc.goalPct,100,'%')}</div>`;
}

function pMyStatusCard(C){
  const cur=String(S.pstatus||'');
  const m=myCardEnriched();
  return `<div class='glass card'><div class='pcard-top'><div><small>Your live card</small><h3 style='margin:2px 0 0'>What ${esc(partnerNameOf(C))} sees</h3></div><button class='sw' data-cl='syncnow'>Sync now</button></div>`+
    `<div class='pchip'>${m.mood?esc(m.mood)+' ':''}${esc(m.stage)} \u00b7 ${m.today}% today \u00b7 ${m.streak}d streak</div>`+
    `<div class='pstatus-pick'>${PSTATUS.map(p=>`<button type='button' class='sw${cur===p?' on':''}' data-cl='stset' data-s='${esc(p)}'>${esc(p)}</button>`).join('')}</div>`+
    `<div class='row'><input id='pstat_in' maxlength='120' value='${esc(cur)}' placeholder='Share what you are up to\u2026'><button class='sw' data-cl='stsave'>Update</button></div>`+
    `<p class='pmeta'>Last synced: ${esc(ago(C.lastCardAt))}</p></div>`;
}

function setFeedback(el, C) {
  if (!el || !C) return;
  if (C.err) {
    el.className = 'aerr';
    el.textContent = C.err;
  } else if (C.msg) {
    el.className = 'aok';
    el.textContent = C.msg;
  } else {
    el.className = 'aerr';
    el.textContent = '';
  }
}

function updateCharCount() {
  const inp = $('cl_msg');
  const cnt = $('cmcnt');
  if (!inp || !cnt) return;
  const n = inp.value.length;
  cnt.textContent = n + '/500';
  cnt.classList.toggle('warn', n >= 450);
}

function partnerLive(){
  const C=window.Cloud;
  if(!C||!C.user)return;
  const s=$('pstats');
  if(s&&C.partnerCard)s.innerHTML=pTiles(C.partnerCard);
  const ps=$('pstatus_view');
  if(ps){
    const pc=C.partnerCard;
    const txt=pc&&(pc.mood||pc.status)?`${pc.mood?pc.mood+' ':''}${pc.status||'No status note yet'}`:'';
    ps.innerHTML=txt?`<div class='pstatus-pill'>Currently: ${esc(txt)}</div>`:'';
  }
  const pa=$('pupdated');
  if(pa&&C.partnerCard)pa.textContent='Updated '+ago(C.partnerCard.at);
  const pt=$('ptog');
  if(pt&&C.partnerCard){
    const m=myCardEnriched(),pc=C.partnerCard;
    pt.innerHTML=`<div><small>Combined streak</small><b>${(m.streak||0)+(pc.streak||0)}d</b></div><div><small>Combined XP</small><b>${(m.xp||0)+(pc.xp||0)}</b></div><div><small>Tasks together</small><b>${(m.week||0)+(pc.week||0)}</b></div>`;
  }
  const v=$('pvs');
  if(v)v.innerHTML=pVs();
  const l=$('cmlist');
  if(l){l.innerHTML=pComments();l.scrollTop=l.scrollHeight}
  const ms=$('pmystat');
  if(ms&&isPaired(C)&&document.activeElement!==$('pstat_in'))ms.innerHTML=pMyStatusCard(C);
  const bm=$('bkmeta');
  if(bm){
    bm.textContent=C.backupConflict?'Auto-backup paused':(C.lastBackupAt?'Last backup: '+ago(C.lastBackupAt):'Auto-backup enabled');
  }
  setFeedback(document.querySelector('#grid .aerr, #grid .aok'), C);
}

function partnerCloudHTML(){
  const C=window.Cloud;
  pKey=pState();
  const me=myNameOf();
  const hero=(title,msg,btns,extra)=>`<div class='glass card couplec pfull'><div class='cpl'>${coupleSVG()}<div class='cpt'>${extra||''}<h3>${title}</h3><p>${msg}</p><div class='pact-row'>${btns||''}</div></div></div></div>`;

  if(!C||!C.configured){
    return hero(esc(me)+' &amp; you','Partner mode is completely optional — enjoy Bloom solo anytime! Accounts are not switched on yet, so for now you can swap cards by code below.','',`<div class='cpl-top'><span class='popt'>Optional</span><small>Friendly Competition</small></div>`)+partnerOffline();
  }
  if(!C.user){
    return hero(esc(me)+' &amp; \u2026','Partner mode is completely optional — use Bloom solo anytime, or sign in to challenge a partner and compare progress live.',`<button class='sw wadd' data-cl='signin'>Sign in or create account</button>`,`<div class='cpl-top'><span class='popt'>Optional</span><small>Friendly Competition</small></div>`)+partnerOffline();
  }

  const conflictNote = C.backupConflict
    ? `<div class='anotice'><span>This device has local data and your account already has a cloud backup. Auto-backup is paused so nothing is overwritten.</span></div>`
    : '';
  const bkMeta = C.backupConflict
    ? 'Auto-backup paused'
    : (C.lastBackupAt ? 'Last backup: ' + ago(C.lastBackupAt) : 'Auto-backup enabled');
  const acct=`<div class='glass card'><div class='pcard-top'><div><small>Account</small><h3 style='margin:2px 0 0'>${esc(C.user.name||C.user.email)}</h3></div><span class='pchip' id='bkmeta'>${esc(bkMeta)}</span></div><p>${esc(C.user.email)} \u00b7 ${C.backupConflict?'choose whether to restore or overwrite your cloud backup.':'your planner backs up automatically.'}</p>${conflictNote}<div class='btns' style='margin-top:12px;flex-wrap:wrap'><button class='sw' data-cl='cpemail'>Copy my email</button><button class='sw' data-cl='bk'>Back up now</button><button class='sw' data-cl='rs'>Restore from cloud</button><button class='sw' data-cl='out'>Sign out</button></div></div>`;

  const noticeBar = C.notice
    ? `<div class='anotice'><span>${esc(C.notice)}</span><button class='x' data-cl='dismiss' title='Dismiss'>\u00d7</button></div>`
    : '';
  const verifyBar = !C.user.emailVerified
    ? `<div class='anotice'><span>Verify your email (${esc(C.user.email)}) before sending or accepting partner invites.</span><div class='btns' style='flex:none'><button class='sw' data-cl='verifysend'>Resend email</button><button class='sw wadd' data-cl='verifycheck'>I verified</button></div></div>`
    : '';
  const feedbackCls = C.err ? 'aerr' : 'aok';
  const feedbackTxt = esc(C.err || C.msg || '');

  if(!isPaired(C)){
    const inv=C.invIn.map(i=>`<li><span>${esc(i.fromName||i.fromEmail)} wants to connect</span><button class='sw wadd' data-cl='acc' data-id='${esc(i.id)}'>Accept</button><button class='sw' data-cl='dec' data-id='${esc(i.id)}'>Decline</button></li>`).join('');
    const out=C.invOut.filter(i=>i.status==='pending').map(i=>`<li class='mu'><span>Waiting for ${esc(i.toEmail)} to accept\u2026</span><button class='sw' data-cl='cancel' data-id='${esc(i.id)}'>Cancel</button></li>`).join('');
    return hero(esc(me)+' (Solo Mode)','Partner sharing is 100% optional. Stay solo with full cloud backup, or invite a friend/partner by email to race side by side and cheer each other on.','',`<div class='cpl-top'><span class='popt'>Optional</span><small>Friendly Competition</small></div>`)+
      `<div class='pgrid'><div class='glass card'><div class='pcard-top'><div><small>Connect (optional)</small><h3 style='margin:2px 0 0'>Invite a partner</h3></div><span class='popt'>Not required</span></div><p>They need a verified Bloom account with that email address.</p>${verifyBar}${noticeBar}<div class='row'><input id='cl_email' type='email' placeholder='Partner\u2019s email'${!C.user.emailVerified?' disabled':''}><button class='sw wadd' data-cl='invite'${!C.user.emailVerified?' disabled':''}>Send invite</button></div><ul class='tl'>${inv}${out}</ul><p class='${feedbackCls}'>${feedbackTxt}</p></div>${acct}</div>`;
  }

  const pc=C.partnerCard,pn=partnerNameOf(C),m=myCardEnriched();
  const dTog=daysSince(C.pair&&C.pair.at);
  const heroExtra=`<div class='cpl-top'><span class='plive'><i></i>Live &amp; Connected</span><span class='pdays'>\u2764\ufe0f Day ${dTog} together</span></div>`;
  const togStrip=`<div class='ptog' id='ptog'><div><small>Combined streak</small><b>${(m.streak||0)+((pc&&pc.streak)||0)}d</b></div><div><small>Combined XP</small><b>${(m.xp||0)+((pc&&pc.xp)||0)}</b></div><div><small>Tasks together</small><b>${(m.week||0)+((pc&&pc.week)||0)}</b></div></div>`;
  const pStTxt=pc&&(pc.mood||pc.status)?`${pc.mood?pc.mood+' ':''}${pc.status||'No status note yet'}`:'';

  setTimeout(()=>{if(C.user&&C.syncReady)C.pushCard(myCardEnriched());partnerLive();updateCharCount()},0);

  const partnerProg=`<div class='glass card'><div class='pcard-top'><div><small>${esc(pn)}\u2019s progress</small><h3 style='margin:2px 0 0'>${pc?'Live stats':'Waiting for first update\u2026'}</h3></div>${pc?`<span class='pbadge'>${esc(STAGE_EMO[pc.stage]||'')} ${esc(pc.stage||'Seed')}</span>`:''}</div><div id='pstatus_view'>${pStTxt?`<div class='pstatus-pill'>Currently: ${esc(pStTxt)}</div>`:''}</div><div class='tiles' id='pstats'>${pc?pTiles(pc):''}</div>${pc&&pc.goal?`<p style='margin-top:10px'><b>Goal:</b> ${esc(pc.goal)}</p>`:''}<p class='pmeta' id='pupdated'>${pc?'Updated '+esc(ago(pc.at)):'Share updates automatically when they open Bloom.'}</p></div>`;

  const chatCard=`<div class='glass card'><div class='pcard-top'><div><small>Comments</small><h3 style='margin:2px 0 0'>Between us</h3></div><button type='button' class='sw' data-cl='emog'>${emoOpen?'Hide emoji':'\ud83d\ude0a Emoji'}</button></div><div class='cml' id='cmlist'>${pComments()}</div><div class='stks'>${PSTK.map(t=>`<button class='sw stk' data-cl='stk' data-t='${esc(t)}'>${t}</button>`).join('')}</div>${emoOpen?`<div class='emo'>${PEMO.map(e=>`<button type='button' data-cl='emo' data-e='${esc(e)}'>${e}</button>`).join('')}</div>`:''}<div class='row'><input id='cl_msg' maxlength='500' placeholder='Write something for ${esc(pn)}'><button class='sw wadd' data-cl='send'>Send</button></div><div class='cmfoot'><span>Tap any message to react</span><span id='cmcnt' class='cmcnt'>0/500</span></div><p class='${feedbackCls}'>${feedbackTxt}</p></div>`;

  return hero(esc(me)+' &amp; '+esc(pn),`Connected \u2665 Share your day, cheer each other on, and grow together.${togStrip}`,`<button class='sw wadd' data-cl='cheer'>Send cheer \u2764\ufe0f</button><button class='sw' data-cl='unpair'>Disconnect</button>`,heroExtra)+
    `<div class='pgrid'><div class='pcol'>${partnerProg}<div id='pvs'>${pVs()}</div></div><div class='pcol'>${chatCard}<div id='pmystat'>${pMyStatusCard(C)}</div></div></div>`+
    `<div class='pfull'>${acct}</div>`;
}

/* login screen */
let auMode='in';
function authUI(){
  const C=window.Cloud,w=$('auth');
  if(!w||!C)return;
  const need=C.configured&&C.ready&&!C.user&&!localStorage.getItem('bloom_guest');
  w.hidden=!need;
  setFeedback($('au_err'), C);
  $('au_name').hidden=auMode!=='up';
  const pw=$('au_pw');
  if(pw)pw.autocomplete=auMode==='up'?'new-password':'current-password';
  document.querySelectorAll('[data-au=in],[data-au=up]').forEach(b=>b.classList.toggle('on',b.dataset.au===auMode));
  const g=document.querySelector('[data-au=go]');
  if(g){g.textContent=C.busy?'Please wait\u2026':auMode==='up'?'Create account':'Sign in';g.disabled=!!C.busy}
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-au]');
  if(!b||!window.Cloud)return;
  const a=b.dataset.au,C=window.Cloud;
  if(a==='in'||a==='up'){auMode=a;C.err='';C.msg='';authUI()}
  else if(a==='go'){
    if(C.busy)return;
    const em=$('au_email').value.trim(),pw=$('au_pw').value;
    if(auMode==='up'){const nm=$('au_name').value.trim();C.signUp(nm,em,pw).then(ok=>{if(ok&&nm){S.name=nm;save()}})}
    else C.signIn(em,pw);
  }
  else if(a==='google'){if(!C.busy)C.google()}
  else if(a==='reset'){
    const em=$('au_email').value.trim();
    if(!em){C.err='Type your email first, then press Forgot password.';C.msg='';authUI();return}
    C.reset(em);
  }
  else if(a==='guest'){localStorage.setItem('bloom_guest','1');authUI()}
});

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cl]');
  if(!b||!window.Cloud)return;
  const C=window.Cloud,a=b.dataset.cl;
  const invIn=()=>C.invIn.find(x=>x.id===b.dataset.id);
  const invOut=()=>C.invOut.find(x=>x.id===b.dataset.id);
  if(a==='signin'){localStorage.removeItem('bloom_guest');authUI()}
  else if(a==='invite')C.invite($('cl_email').value);
  else if(a==='cancel'){const i=invOut();if(i)C.cancelInvite(i)}
  else if(a==='acc'){const i=invIn();if(i)C.accept(i)}
  else if(a==='dec'){const i=invIn();if(i)C.decline(i)}
  else if(a==='unpair'){if(confirm('Disconnect from your partner?'))C.unpair()}
  else if(a==='dismiss')C.dismissNotice();
  else if(a==='verifysend')C.sendVerification();
  else if(a==='verifycheck')C.refreshVerification();
  else if(a==='cheer'){C.comment('\u2764\ufe0f Sending you a big cheer today! You\u2019ve got this!');const l=$('cmlist');if(l)l.scrollIntoView({behavior:'smooth',block:'center'})}
  else if(a==='emog'){emoOpen=!emoOpen;const draft=($('cl_msg')||{}).value||'';show('partner');const inp=$('cl_msg');if(inp){inp.value=draft;inp.focus();updateCharCount()}}
  else if(a==='stset'){
    S.pstatus=S.pstatus===b.dataset.s?'':b.dataset.s;
    save();
    C.pushCard(myCardEnriched()).then(()=>partnerLive());
  }
  else if(a==='stsave'){
    const inp=$('pstat_in');
    S.pstatus=inp?inp.value.trim().slice(0,120):'';
    save();
    C.pushCard(myCardEnriched()).then(ok=>{b.textContent=ok?'Updated \u2713':'Error';setTimeout(()=>{if(b.isConnected)b.textContent='Update'},1800);partnerLive()});
  }
  else if(a==='syncnow'){
    C.pushCard(myCardEnriched()).then(ok=>{b.textContent=ok?'Synced \u2713':'Failed';setTimeout(()=>{if(b.isConnected)b.textContent='Sync now'},1800);partnerLive()});
  }
  else if(a==='cpemail'){
    if(C.user&&C.user.email){
      try{if(navigator.clipboard)navigator.clipboard.writeText(C.user.email)}catch(x){}
      b.textContent='Copied \u2713';
      setTimeout(()=>{if(b.isConnected)b.textContent='Copy my email'},1800);
    }
  }
  else if(a==='send'){
    const inp=$('cl_msg');
    if(!inp)return;
    const t=inp.value;
    if(t.trim())C.comment(t).then(ok=>{if(ok&&$('cl_msg')){$('cl_msg').value='';updateCharCount()}});
  }
  else if(a==='out')C.signOut();
  else if(a==='stk')C.comment(b.dataset.t);
  else if(a==='rx')C.react(b.dataset.id,b.dataset.e);
  else if(a==='emo'){
    const i=$('cl_msg');
    if(i){
      const st=i.selectionStart==null?i.value.length:i.selectionStart;
      const en=i.selectionEnd==null?st:i.selectionEnd;
      i.value=(i.value.slice(0,st)+b.dataset.e+i.value.slice(en)).slice(0,500);
      i.focus();
      const p=Math.min(500,st+b.dataset.e.length);
      i.setSelectionRange(p,p);
      updateCharCount();
    }
  }
  else if(a==='bk'){
    if(C.backupConflict&&!confirm('This device has local data and your account already has a cloud backup. Replace the cloud backup with what is on this device?'))return;
    C.backup(true).then(ok=>{b.textContent=ok?'Saved \u2713':'Failed';setTimeout(()=>{if(b.isConnected)b.textContent='Back up now'},2000)});
  }
  else if(a==='rs'){if(confirm('Replace the data on this device with your cloud backup?'))C.restore()}
});

document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='cl_msg')updateCharCount();
});

document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  if(e.target.id==='cl_msg'){const b=document.querySelector('[data-cl=send]');if(b)b.click()}
  else if(e.target.id==='pstat_in'){const b=document.querySelector('[data-cl=stsave]');if(b)b.click()}
  else if(e.target.id==='cl_email'){const b=document.querySelector('[data-cl=invite]');if(b)b.click()}
  else if(e.target.id==='au_pw'||e.target.id==='au_email'||e.target.id==='au_name'){const b=document.querySelector('[data-au=go]');if(b)b.click()}
});

document.addEventListener('cloud',()=>{
  authUI();
  if(S.tab==='partner'){
    if(pState()!==pKey)show('partner');
    else partnerLive();
  }
});

setInterval(()=>{
  const C=window.Cloud;
  if(C&&C.user&&C.syncReady){
    try{C.pushCard(myCardEnriched())}catch(e){}
    C.backup(false);
  }
},20000);

document.addEventListener('visibilitychange',()=>{
  const C=window.Cloud;
  if(document.hidden&&C&&C.user&&C.syncReady){
    try{C.pushCard(myCardEnriched())}catch(e){}
    C.backup(false);
  }
});

window.partnerHTML=partnerCloudHTML;

document.body.classList.toggle('tab-partner',S.tab==='partner');
if(window.Cloud&&window.Cloud.ready){
  authUI();
  if(S.tab==='partner'&&pState()!==pKey)show('partner');
}
})();
