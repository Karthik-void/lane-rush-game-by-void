// Online Sync & Owner-Only Control Service
// Works 100% locally out of the box (Local Preview Mode).
// When Firebase is configured in firebase-config.js, automatically upgrades to
// real-time Cloud Firestore + server-enforced owner-only Firestore Security Rules!
(function () {
  const DEFAULT_SETTINGS = {
    maintenance: false,
    maintenanceMessage: 'The owner has paused the game for a quick pit stop. Back soon!',
    announcement: '',
    baseSpeedMultiplier: 1.0,
    obstacleDensity: 1.0,
    doubleCoins: false,
    doubleScore: false,
    theme: 'auto',
  };

  const LOCAL_SETTINGS_KEY = 'lane_rush_live_settings_v1';
  const LOCAL_LB_KEY = 'lane_rush_leaderboard_v1';
  const LOCAL_PASS_HASH_KEY = 'lane_rush_owner_passhash_v1';

  const DEFAULT_LOCAL_LB = [
    { id: 'seed1', name: 'TurboKid', score: 4250, distance: 860, coins: 92, carId: 'cyber' },
    { id: 'seed2', name: 'RoadFlash', score: 3180, distance: 640, coins: 64, carId: 'sunset' },
    { id: 'seed3', name: 'CityDash', score: 2140, distance: 430, coins: 45, carId: 'taxi' },
  ];

  async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function sanitizeSettings(raw) {
    const s = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    s.maintenance = Boolean(s.maintenance);
    s.maintenanceMessage = String(s.maintenanceMessage || '').slice(0, 200);
    s.announcement = String(s.announcement || '').slice(0, 160);
    s.baseSpeedMultiplier = Math.max(0.5, Math.min(2.0, Number(s.baseSpeedMultiplier) || 1));
    s.obstacleDensity = Math.max(0.5, Math.min(1.8, Number(s.obstacleDensity) || 1));
    s.doubleCoins = Boolean(s.doubleCoins);
    s.doubleScore = Boolean(s.doubleScore);
    if (!['auto', 'day', 'sunset', 'night'].includes(s.theme)) s.theme = 'auto';
    return s;
  }

  class OnlineService {
    constructor() {
      this.cfg = window.LANE_RUSH_FIREBASE || { enabled: false };
      this.firebaseReady = false;
      this.isFirebaseMode = Boolean(this.cfg.enabled && this.cfg.config && this.cfg.config.projectId);
      this.settings = this.loadLocalSettings();
      this.listeners = new Set();
      this.isOwnerUnlocked = false;
      this.ownerUser = null;
      this.auth = null;
      this.db = null;
      this.fs = null;
      this.authMod = null;
      this.lastUid = '';
    }

    loadLocalSettings() {
      try {
        const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
        if (raw) return sanitizeSettings(JSON.parse(raw));
      } catch (_) {}
      return { ...DEFAULT_SETTINGS };
    }

    loadLocalLeaderboard() {
      try {
        const raw = localStorage.getItem(LOCAL_LB_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (_) {}
      return [...DEFAULT_LOCAL_LB];
    }

    saveLocalLeaderboard(list) {
      localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(list.slice(0, 50)));
    }

    onSettingsChange(cb) {
      this.listeners.add(cb);
      cb(this.settings);
      return () => this.listeners.delete(cb);
    }

    emitSettings() {
      for (const cb of this.listeners) cb(this.settings);
    }

    hasLocalPasscode() {
      return Boolean(localStorage.getItem(LOCAL_PASS_HASH_KEY));
    }

    async init() {
      if (!this.isFirebaseMode) {
        this.emitSettings();
        return { mode: 'local' };
      }

      try {
        const base = 'https://www.gstatic.com/firebasejs/11.1.0';
        const appMod = await import(`${base}/firebase-app.js`);
        const authMod = await import(`${base}/firebase-auth.js`);
        const fsMod = await import(`${base}/firebase-firestore.js`);

        const app = appMod.initializeApp(this.cfg.config);
        this.auth = authMod.getAuth(app);
        this.db = fsMod.getFirestore(app);
        this.authMod = authMod;
        this.fs = fsMod;
        this.firebaseReady = true;

        // Track auth changes (owner vs regular anonymous player)
        authMod.onAuthStateChanged(this.auth, (user) => {
          this.ownerUser = user;
          this.lastUid = user ? user.uid : '';
          this.isOwnerUnlocked = Boolean(
            user &&
              !user.isAnonymous &&
              this.cfg.ownerUid &&
              this.cfg.ownerUid !== 'REPLACE_WITH_OWNER_UID' &&
              user.uid === this.cfg.ownerUid
          );
        });

        // Sign in players silently via Anonymous Auth so they never have to register
        if (!this.auth.currentUser) {
          authMod.signInAnonymously(this.auth).catch(() => {});
        }

        // Listen live to owner settings
        const liveRef = fsMod.doc(this.db, 'settings', 'live');
        fsMod.onSnapshot(
          liveRef,
          (snap) => {
            if (snap.exists()) {
              this.settings = sanitizeSettings(snap.data());
              this.emitSettings();
            }
          },
          () => {}
        );

        return { mode: 'firebase' };
      } catch (err) {
        console.warn('Firebase init failed; falling back to local preview mode:', err);
        this.isFirebaseMode = false;
        this.firebaseReady = false;
        this.emitSettings();
        return { mode: 'local', error: err.message };
      }
    }

    async unlockLocal(passcode) {
      const clean = String(passcode || '').trim();
      if (clean.length < 4) {
        return { ok: false, message: 'Passcode must be at least 4 characters.' };
      }
      const hashed = await sha256(`lane-rush:${clean}`);
      const existing = localStorage.getItem(LOCAL_PASS_HASH_KEY);
      if (!existing) {
        localStorage.setItem(LOCAL_PASS_HASH_KEY, hashed);
        this.isOwnerUnlocked = true;
        return { ok: true, created: true };
      }
      if (existing === hashed) {
        this.isOwnerUnlocked = true;
        return { ok: true, created: false };
      }
      return { ok: false, message: 'Wrong owner passcode.' };
    }

    async signInOwnerGoogle() {
      if (!this.firebaseReady) {
        return { ok: false, message: 'Firebase is not connected yet.' };
      }
      try {
        const provider = new this.authMod.GoogleAuthProvider();
        const cred = await this.authMod.signInWithPopup(this.auth, provider);
        const user = cred.user;
        this.ownerUser = user;
        this.lastUid = user.uid;

        if (!this.cfg.ownerUid || this.cfg.ownerUid === 'REPLACE_WITH_OWNER_UID') {
          return {
            ok: false,
            needsUidSetup: true,
            uid: user.uid,
            message: 'Almost done! Copy your UID below into firebase-config.js and firestore.rules, then redeploy.',
          };
        }

        if (user.uid !== this.cfg.ownerUid) {
          await this.authMod.signOut(this.auth);
          await this.authMod.signInAnonymously(this.auth).catch(() => {});
          return { ok: false, message: 'Access denied: only the game owner account can unlock this panel.' };
        }

        this.isOwnerUnlocked = true;
        return { ok: true, uid: user.uid, email: user.email || '' };
      } catch (err) {
        return { ok: false, message: err.message || 'Sign-in cancelled.' };
      }
    }

    async lockOwner() {
      this.isOwnerUnlocked = false;
      if (this.firebaseReady && this.auth.currentUser && !this.auth.currentUser.isAnonymous) {
        await this.authMod.signOut(this.auth).catch(() => {});
        await this.authMod.signInAnonymously(this.auth).catch(() => {});
      }
    }

    async saveSettings(next) {
      if (!this.isOwnerUnlocked) {
        return { ok: false, message: 'Owner authorization required.' };
      }
      const clean = sanitizeSettings(next);

      if (this.firebaseReady) {
        try {
          const ref = this.fs.doc(this.db, 'settings', 'live');
          await this.fs.setDoc(ref, {
            ...clean,
            updatedAt: this.fs.serverTimestamp(),
          });
          this.settings = clean;
          this.emitSettings();
          return { ok: true, message: 'Published live to all players online!' };
        } catch (err) {
          return { ok: false, message: err.message || 'Permission denied by server.' };
        }
      }

      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(clean));
      this.settings = clean;
      this.emitSettings();
      return { ok: true, message: 'Saved in Local Preview Mode!' };
    }

    async fetchLeaderboard(maxItems = 25) {
      if (this.firebaseReady) {
        try {
          const q = this.fs.query(
            this.fs.collection(this.db, 'leaderboard'),
            this.fs.orderBy('score', 'desc'),
            this.fs.limit(Math.min(maxItems, 50))
          );
          const snap = await this.fs.getDocs(q);
          return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        } catch (err) {
          console.warn('Leaderboard fetch failed:', err);
          return [];
        }
      }
      return this.loadLocalLeaderboard()
        .sort((a, b) => b.score - a.score)
        .slice(0, maxItems);
    }

    async submitScore({ name, score, distance, coins, carId }) {
      const cleanName = String(name || 'Speedster').trim().slice(0, 16) || 'Speedster';
      const entry = {
        name: cleanName,
        score: Math.max(0, Math.min(5000000, Math.round(score))),
        distance: Math.max(0, Math.min(500000, Math.round(distance))),
        coins: Math.max(0, Math.min(100000, Math.round(coins))),
        carId: ['sunset', 'cyber', 'taxi', 'police', 'mint'].includes(carId) ? carId : 'sunset',
      };

      if (this.firebaseReady) {
        try {
          if (!this.auth.currentUser) {
            await this.authMod.signInAnonymously(this.auth);
          }
          await this.fs.addDoc(this.fs.collection(this.db, 'leaderboard'), {
            ...entry,
            ownerUid: this.auth.currentUser.uid,
            createdAt: this.fs.serverTimestamp(),
          });
          return { ok: true, message: 'Score posted to global leaderboard!' };
        } catch (err) {
          return { ok: false, message: err.message || 'Could not post score.' };
        }
      }

      const list = this.loadLocalLeaderboard();
      list.push({ id: `loc_${Date.now()}`, ...entry });
      list.sort((a, b) => b.score - a.score);
      this.saveLocalLeaderboard(list);
      return { ok: true, message: 'Saved to local leaderboard!' };
    }

    async deleteScore(entryId) {
      if (!this.isOwnerUnlocked) return { ok: false, message: 'Owner only.' };
      if (this.firebaseReady) {
        try {
          await this.fs.deleteDoc(this.fs.doc(this.db, 'leaderboard', entryId));
          return { ok: true };
        } catch (err) {
          return { ok: false, message: err.message || 'Delete blocked.' };
        }
      }
      const next = this.loadLocalLeaderboard().filter((e) => e.id !== entryId);
      this.saveLocalLeaderboard(next);
      return { ok: true };
    }

    async clearLeaderboard() {
      if (!this.isOwnerUnlocked) return { ok: false, message: 'Owner only.' };
      if (this.firebaseReady) {
        try {
          const snap = await this.fs.getDocs(
            this.fs.query(this.fs.collection(this.db, 'leaderboard'), this.fs.limit(100))
          );
          await Promise.all(snap.docs.map((d) => this.fs.deleteDoc(d.ref)));
          return { ok: true, count: snap.size };
        } catch (err) {
          return { ok: false, message: err.message || 'Clear failed.' };
        }
      }
      this.saveLocalLeaderboard([]);
      return { ok: true };
    }
  }

  window.OnlineService = new OnlineService();
})();
