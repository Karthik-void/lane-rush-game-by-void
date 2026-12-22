# 🚗 Lane Rush Game by Void

A bright, **Subway Surfers-style 3D-perspective endless car dodge game** — free for everyone to play online on desktop or mobile, with **owner-only live controls**.

![Lane Rush Game by Void](https://img.shields.io/badge/Play-Free%20Online-ffb703?style=for-the-badge)
![Zero Dependencies](https://img.shields.io/badge/Zero-Dependencies-2de2e6?style=for-the-badge)
![Mobile & Desktop](https://img.shields.io/badge/Desktop%20%26%20Mobile-Ready-38e59a?style=for-the-badge)

---

## 🎮 Controls

| Action | Keyboard | Mobile |
| :--- | :--- | :--- |
| **Switch Lane** | `←` / `→` or `A` / `D` | Swipe Left / Right |
| **Jump Low Barriers** | `↑` / `W` / `Space` | Swipe Up |
| **Duck Overhead Gates** | `↓` / `S` | Swipe Down |
| **Pause** | `P` or `Esc` | Tap `⏸` |
| **Owner Control Panel** | `Ctrl + Shift + O` (or `?owner=1`) | Tap `👑` |

---

## ✨ Features

- **3D-Perspective Endless Highway** with smooth lane banking, speed lines, particle bursts, and a dynamic **Day → Sunset → Neon Night** cycle
- **Smart Fair Spawner** that always leaves at least one solvable path: oncoming sedans, trucks, buses, jumpable orange barriers, duckable red clearance gates, and glowing launch ramps
- **Power-Ups:** 🧲 Magnet, 🛡 Shield, ⚡ Turbo Blast, and ✨ 2× Score
- **Near-Miss Combos** with floating score popups & screen shake
- **Garage:** 5 unlockable stylized cars (`Sunset GT`, `Metro Taxi`, `Mint Drift`, `Interceptor`, `Cyber Nova`) unlocked using coins earned in-game
- **Synthesized Web Audio** engine, sound effects, and upbeat background pulse with a mute toggle (no external audio files needed)
- **Owner-Only Live Control Panel:**
  - Pause / resume the game globally with a custom maintenance message
  - Toggle **2× Coins** and **2× Score** events
  - Adjust live speed multiplier & obstacle density
  - Force Day / Sunset / Neon Night theme or Auto Cycle
  - Broadcast a global announcement banner across every player's screen
  - Moderate or wipe the leaderboard

---

## 🚀 Run Locally

Requires only Node.js (no `npm install` needed):

```bash
node server.js
```

Then open **http://localhost:4173**.

In **Local Preview Mode**, clicking **👑 Owner Control** lets you create a local passcode on your device to test all owner controls right away.

---

## 🌐 Publish Free Online (with Real Owner-Only Control)

This repo is pre-configured for **Firebase Hosting + Cloud Firestore**, so anyone can play for free online while **Google's servers enforce `firestore.rules`** so only **your** Google account can change live settings, pause the game, post announcements, or delete leaderboard scores:

1. Create a free project at [Firebase Console](https://console.firebase.google.com).
2. Enable **Authentication → Sign-in method**:
   - **Anonymous** (so players can play & post scores with zero sign-up)
   - **Google** (for **your** owner login only)
3. Create a **Cloud Firestore** database (Production mode).
4. Register a **Web App** in Project Settings, copy its config into `public/firebase-config.js`, and set `enabled: true`.
5. Deploy:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy
   ```
6. Open your live URL, click **👑 Owner Control → Sign in with Owner Google Account**, and copy your **Owner UID**.
7. Paste your UID into both `public/firebase-config.js` (`ownerUid`) and `firestore.rules` (`REPLACE_WITH_OWNER_UID`).
8. Run `firebase deploy` one more time.

> **Security Note:** Anonymous clients can submit scores directly within allowed integer bounds in `firestore.rules`. For stronger anti-cheat protection in a huge public launch, enable Firebase App Check or validate score submissions with a Cloud Function.

---

## 📁 Project Structure

```text
lane-rush-game-by-void/
├── public/
│   ├── index.html          # Game shell, HUD, Garage, Leaderboard & Owner UI
│   ├── styles.css          # Responsive desktop & mobile arcade styling
│   ├── game.js             # 3D-perspective runner engine, physics & spawner
│   ├── audio.js            # Synthesized Web Audio engine & sound effects
│   ├── online.js           # Local preview + live Cloud Firestore sync
│   └── firebase-config.js  # Firebase config template (optional)
├── firestore.rules         # Server-enforced owner-only security rules
├── firestore.indexes.json  # Leaderboard score index
├── firebase.json           # Firebase Hosting & Firestore config
├── server.js               # Zero-dependency local Node server
└── README.md               # This file
```

---

Made by **Void** (`Karthik-void`).
