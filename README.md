# Bloom — Personal Planner & Goal Tracker (PWA)

A frosted-glass, winter-themed personal planner **Progressive Web App (PWA)** designed to keep daily habits, schedules, long-term goals, reading progress, and optional accountability partners in one calm, installable workspace.

**Live App:** [https://celo-48d2d.web.app](https://celo-48d2d.web.app) · **Repository:** [Bloom-Planner-App](https://github.com/sanvichaudhary/Bloom-Planner-App)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-Installable-7C8CF0?style=flat-square)

---

## Overview

**Bloom** is built with **zero build tools and zero frontend frameworks** — just clean vanilla HTML, CSS, and ES-module JavaScript paired with Firebase Authentication and Cloud Firestore for optional cross-device sync.

It follows a **local-first** approach:
- Works immediately in **Guest Mode** with all data saved locally in the browser.
- Optionally syncs across **Windows, Android, and iOS** when signed in with Email/Password or Google.
- Keeps **Partner Mode completely optional** — solo users get the full experience without connecting to anyone.

---

## Key Features

### Home Dashboard
- Dynamic time-based greeting (**Guest** until signed in; displays authenticated user's name afterward).
- Live date card, digital clock, and mini monthly calendar.
- Dynamic sky backdrop (**Auto / Day / Dusk / Night**) with toggleable falling snow (`requestAnimationFrame` pauses automatically when turned off).
- Editable daily thought / quote with shuffle and reset controls.
- **Top 3 priorities** with active-focus highlighting.
- Interactive **water intake glass** with pouring animation and drag-to-adjust level.
- **Mood & energy** check-in tracker.
- **Habits grid** with streak flames, liquid fill indicators, flower bloom states, and numeric progress loggers (e.g., study hours, workout minutes).

### Today & Full Week Planner
- **Today** — Visual 24-hour sky timeline with sun/moon arc, live current-time indicator, and scheduled task blocks.
- **Full Week** — Hour-by-hour 7-day calendar grid with horizontal scroll support on mobile, tap-to-add time slots, duration selector, and completion toggling.

### Goals & 6-Month Roadmap
- Define your **Destination**, **Why it matters**, and **What you want to gain**.
- Live visual roadmap map that updates as you type.
- **Skill progress tracker** with interactive sliders (`0–100%`).
- **6-Month milestone cards** with completion progress bars.

### Stats & Life Balance
- 7-day summary tiles: streak, tasks completed, average water, average sleep, average study, and focus sessions.
- Bar charts for daily tasks, water, sleep, and study, plus a 7-day mood line chart.
- Interactive **Life Balance radar wheel** across *Career, Skills, Health, Mind, Money,* and *Fun*.

### Cherry Blossom Tree & Companion
- Full-bleed, properly proportioned cherry blossom tree card that sheds animated petals while your daily streak is active and rests when paused.
- XP-based **Companion plant** (*Seed → Sprout → Seedling → Young tree → Blooming → Snow guardian*).
- Unlockable **achievement badges** (streak milestones, hydration, focus sessions, goals, reading).

### Reading Library
- Cozy wooden bookshelf displaying featured covers, dynamic book spines, page progress tracking (`-10 / +10` or custom input), finished stars, and add/remove controls.

### Optional Partner Mode (Friendly Competition)
- **Works offline too** via shareable progress codes (`BLOOM1:...`) when signed out.
- When signed in with a **verified email**, invite a friend or partner by email:
  - Live progress cards (streak, today %, tasks this week, goal %, companion stage, XP).
  - Live mood & custom status updates (`Studying`, `Working`, `On a break`, etc.).
  - Side-by-side **You vs Partner** comparison bars with leader highlights and combined team metrics.
  - Real-time chat (**Between us**) with date separators, stickers, collapsible emoji tray, 500-character counter, and independent per-user reactions.
  - Atomic disconnect/unpair flow that updates both accounts (including offline self-healing) and supports reconnecting later.

### Profile, Onboarding, Feedback & PWA
- Top-right circular **profile avatar & frosted-glass dropdown** showing initials or profile photo, display name, email, login status, verification reminder, **Account Settings**, **Quick Tour**, **Send Feedback**, and **Logout**.
- **4-step skippable Quick Tour** (auto-shown once for new users; replayable anytime).
- **In-app Feedback modal** (*Bug / Idea / Love it / Other*, 1000-char limit, no email attached).
- **Responsive mobile bottom dock** (`≤ 860px`) with smooth horizontal tab scrolling, safe-area inset support, and desktop left rail preserved.
- **PWA installable** on Windows (Chrome/Edge), Android (Chrome), and iOS (Safari) with offline app-shell caching via Service Worker.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Vanilla HTML5, CSS3 (Frosted-glass dark UI, CSS Grid/Flexbox, SVG animations), ES Modules |
| Authentication | Firebase Auth (`Email/Password`, `Google Sign-In`, email verification, password reset) |
| Database | Cloud Firestore (real-time listeners, atomic `writeBatch`, server timestamps) |
| Offline & PWA | Web App Manifest (`manifest.webmanifest`) + Service Worker (`sw.js`) |
| Hosting | Firebase Hosting (HTTPS, no framework build step required) |

---

## Architecture & Security Highlights

- **Strict Firestore Security Rules** (`firestore.rules.example`):
  - Default deny catch-all (`allow read, write: if false`).
  - `/users/{uid}` and `/backups/{uid}` are strictly owner-only.
  - `/cards/{uid}` cannot be listed and is readable only by the owner or a verified, currently active partner.
  - **Email verification (`email_verified == true`)** enforced for partner invitations and acceptance.
  - **Deterministic IDs** for invites (`fromUid__toEmail`) and pairs (`minUid__maxUid`) prevent duplicate invitations and pair documents.
  - **Atomic `writeBatch()` transitions** couple invite acceptance ↔ pair creation/reactivation and pair deactivation ↔ invite ending.
  - **Per-user reaction isolation** via dot-notation updates (`reactions.<uid>` with `deleteField()`) verified by `Map.diff()`.
  - **Schema & numeric bounds validation** on cards, comments (1–500 chars, non-whitespace regex), backups (non-empty, ≤ 900 KB), and feedback (≤ 1000 chars).
- **Data Integrity & Account Isolation:**
  - Auth generation counter discards stale async auth callbacks.
  - Signing out or switching accounts wipes previous local `bloom*` keys and reloads cleanly.
  - Auto-backup uses a promise concurrency lock, ignores seed-only empty states, checks UTF-8 byte length before writing, and pauses (`backupConflict`) if guest data exists alongside an existing cloud backup.
  - Dynamic HTML output escapes user-provided strings via `esc()`.

---

## Project Structure

```text
├── index.html                  # Main app, styles, planner views, profile menu, tour & feedback
├── cloud.js                    # Firebase Auth, backup/restore, partner sync & feedback API
├── partner-cloud.js            # Partner UI, auth modal, comparison bars & live comments add-on
├── firebase-config.example.js  # Template for Firebase web app config & ADMIN_EMAIL
├── firestore.rules.example     # Template for Cloud Firestore security rules
├── firebase.json               # Firebase Hosting config (excludes dotfiles, .git, rules & templates)
├── manifest.webmanifest        # PWA manifest (icons, display mode, theme colors)
├── sw.js                       # Service worker (same-origin caching + offline navigation fallback)
├── privacy.html                # Draft Privacy Policy template
├── terms.html                  # Draft Terms of Use template
├── icon-192.png                # PWA app icon (192×192)
├── icon-512.png                # PWA app icon (512×512)
├── tree-bg.jpg                 # Cherry blossom tree artwork
├── partner-hero.jpg            # Partner slide illustration
└── .gitignore                  # Excludes local secrets, config & private files
```

---

## Local Setup

Bloom uses browser ES modules and a Service Worker, so serve it over `http://localhost` (not `file://`):

### 1. Clone the Repository
```bash
git clone https://github.com/sanvichaudhary/Bloom-Planner-App.git
cd Bloom-Planner-App
```

### 2. Run in Guest / Local-Only Mode
```bash
npx serve .
```
Open the shown `http://localhost:<port>` URL in Chrome or Edge. All features work offline in your browser's `localStorage`.

### 3. Enable Firebase Cloud Sync (Optional)
1. Create a project in [Firebase Console](https://console.firebase.google.com/) (free Spark plan works).
2. Register a Web app and copy `firebase-config.example.js` to **`firebase-config.js`**, filling in your web app config and `ADMIN_EMAIL`.
3. In **Authentication → Sign-in method**, enable **Email/Password** and **Google**.
4. Under **Authentication → Settings → Authorized domains**, add `localhost`, `127.0.0.1`, and your hosting domain.
5. Create a **Cloud Firestore** database, copy `firestore.rules.example` to **`firestore.rules`**, replace the placeholder email inside `isAdmin()`, and publish the rules in **Firestore Database → Rules**.

---

## Deployment & Installation

### Deploy with Firebase Hosting
```bash
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore:rules
```

### Install as an App (PWA)
- **Windows (Chrome / Edge):** Open the live HTTPS link → click the **Install** icon in the address bar.
- **Android (Chrome):** Open the link → **`⋮` → Install app**.
- **iPhone (Safari):** Open the link → **Share (`□↑`) → Add to Home Screen**.

---

## Privacy & Configuration Notes

- Local configuration (`firebase-config.js`), live security rules (`firestore.rules`), `.firebaserc`, and editor settings (`.vscode/`) are intentionally excluded via `.gitignore`.
- Guest data stays exclusively in the user's browser (`localStorage`).
- **Legal notice:** `privacy.html` and `terms.html` included in this repository are **draft placeholders** and should be filled in and reviewed before a general public launch.

---

## Author

Built by **[@sanvichaudhary](https://github.com/sanvichaudhary)**
