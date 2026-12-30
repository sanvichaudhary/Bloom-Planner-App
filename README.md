# Bloom

A frosted-glass, winter-themed personal planner **Progressive Web App (PWA)** built with vanilla HTML, CSS, JavaScript, and optional Firebase cloud sync. Installable on Windows, Android, and iOS.

**Live App:** [https://celo-48d2d.web.app](https://celo-48d2d.web.app)

## Features

- **Home Dashboard** — Greeting, live date & clock, mini calendar, dynamic sky theme (Auto / Day / Dusk / Night), snow animation, editable daily quote, Top 3 priorities, interactive water glass tracker, mood & energy check-in, and habits with streaks.
- **Today & Full Week Planner** — 24-hour visual day timeline and hour-by-hour weekly time-block planner.
- **Goals & 6-Month Roadmap** — Destination, "why", expected gains, live visual goal map, skill progress sliders, and 6-month milestones.
- **Stats** — 7-day charts for tasks, water, sleep, study, mood line, and an interactive Life Balance radar wheel.
- **Cherry Blossom Tree & Companion** — Tree sheds petals daily when you keep your streak active; companion plant grows with XP and unlocks badges.
- **Library** — Interactive wooden bookshelf to track books, pages, and finished reads.
- **Optional Partner Mode** — Works 100% solo or as a guest. Optionally connect with a friend/partner by verified email for side-by-side comparison, live status notes, comments, stickers, emojis, and per-user reactions.
- **Cloud Backup & PWA** — Automatic per-account cloud backup/restore (with empty-overwrite protection), account switching isolation, in-app 4-step Quick Tour, anonymous feedback submission, and offline install support.

## Project Structure

```text
index.html                  # Main Bloom app, styles, planner logic, profile dropdown, tour & feedback
cloud.js                    # Firebase Auth, cloud backup, partner sync, directory & feedback layer
partner-cloud.js            # Partner UI, login modal, comparison & chat add-on
firebase-config.example.js  # Firebase web config template (copy to firebase-config.js)
firestore.rules.example     # Firestore security rules template (copy to firestore.rules)
manifest.webmanifest        # PWA manifest
sw.js                       # Service worker for offline app shell caching
privacy.html / terms.html   # Draft legal page templates
icon-192.png / icon-512.png # App icons
tree-bg.jpg / partner-hero.jpg # Artwork assets
```

## Local Setup

Because Bloom uses ES modules and a service worker, serve it over `http://localhost` (not `file://`):

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Bloom-Planner-App.git
   cd Bloom-Planner-App
   ```
2. **Guest / Local-only mode:** Simply serve the folder and open `http://localhost:<port>/index.html`.
   ```bash
   npx serve .
   ```
3. **Enable Firebase Sync (Optional):**
   - Copy `firebase-config.example.js` to `firebase-config.js` and add your Firebase Web App config.
   - Copy `firestore.rules.example` to `firestore.rules`, set your admin email if desired, and publish the rules in Firebase Console.
   - Enable **Email/Password** and **Google** sign-in in Firebase Authentication.
   - Add `localhost` and your hosting domain to **Authentication → Settings → Authorized domains**.

## Notes

- Personal config (`firebase-config.js`), local rules (`firestore.rules`), `.firebaserc`, and private files are excluded via `.gitignore`.
- Before publishing publicly, review and update the draft placeholders in `privacy.html` and `terms.html`.
