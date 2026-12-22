/* ============================================================
   LANE RUSH — Subway Surfers-style 3D-Perspective Car Runner
   Zero external dependencies · Keyboard + Touch Swipe · 60 FPS
   ============================================================ */
(function () {
  'use strict';

  // ---------------- DOM References ----------------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const shell = document.getElementById('game-shell');

  const elAnnouncement = document.getElementById('announcement-bar');
  const elHudScore = document.getElementById('hud-score');
  const elHudCoins = document.getElementById('hud-coins');
  const elHudEvent2x = document.getElementById('hud-event-2x');
  const elPowerTray = document.getElementById('powerup-tray');
  const elSpeedBadge = document.getElementById('speed-badge');
  const elSpeedNum = document.getElementById('speed-num');
  const elBtnMute = document.getElementById('btn-mute');
  const elBtnPause = document.getElementById('btn-pause');
  const elBtnOwnerOpen = document.getElementById('btn-owner-open');

  const ovStart = document.getElementById('overlay-start');
  const ovPause = document.getElementById('overlay-pause');
  const ovGameOver = document.getElementById('overlay-gameover');
  const ovGarage = document.getElementById('overlay-garage');
  const ovLeaderboard = document.getElementById('overlay-leaderboard');
  const ovMaintenance = document.getElementById('overlay-maintenance');
  const ovOwner = document.getElementById('overlay-owner');

  const elModePill = document.getElementById('mode-pill');
  const elStartBest = document.getElementById('start-best');
  const elStartCoins = document.getElementById('start-coins');
  const elStartCar = document.getElementById('start-car');

  const elGoBestBadge = document.getElementById('gameover-best-badge');
  const elGoReason = document.getElementById('gameover-reason');
  const elGoScore = document.getElementById('go-score');
  const elGoDist = document.getElementById('go-dist');
  const elGoCoins = document.getElementById('go-coins');
  const elPlayerName = document.getElementById('player-name');
  const elScoreForm = document.getElementById('score-form');
  const elBtnSubmitScore = document.getElementById('btn-submit-score');
  const elSubmitMsg = document.getElementById('submit-msg');

  const elGarageCoins = document.getElementById('garage-coins');
  const elGarageGrid = document.getElementById('garage-grid');

  const elLbSubtitle = document.getElementById('lb-subtitle');
  const elLbList = document.getElementById('lb-list');

  const elMaintText = document.getElementById('maintenance-text');

  // Owner Panel DOM
  const elOwnerBadge = document.getElementById('owner-mode-badge');
  const elOwnerAuthView = document.getElementById('owner-auth-view');
  const elOwnerControlsView = document.getElementById('owner-controls-view');
  const elOwnerAuthNote = document.getElementById('owner-auth-note');
  const elOwnerLocalAuth = document.getElementById('owner-local-auth');
  const elOwnerFirebaseAuth = document.getElementById('owner-firebase-auth');
  const elOwnerPassLabel = document.getElementById('owner-pass-label');
  const elOwnerPass = document.getElementById('owner-pass');
  const elOwnerAuthMsg = document.getElementById('owner-auth-msg');
  const elOwnerUidBox = document.getElementById('owner-uid-box');
  const elOwnerSaveMsg = document.getElementById('owner-save-msg');
  const elOwnerLiveStatus = document.getElementById('owner-live-status');

  const elCtrlMaint = document.getElementById('ctrl-maintenance');
  const elCtrl2xCoins = document.getElementById('ctrl-double-coins');
  const elCtrl2xScore = document.getElementById('ctrl-double-score');
  const elCtrlTheme = document.getElementById('ctrl-theme');
  const elCtrlSpeed = document.getElementById('ctrl-speed');
  const elCtrlSpeedVal = document.getElementById('ctrl-speed-val');
  const elCtrlDensity = document.getElementById('ctrl-density');
  const elCtrlDensityVal = document.getElementById('ctrl-density-val');
  const elCtrlAnnouncement = document.getElementById('ctrl-announcement');
  const elCtrlMaintMsg = document.getElementById('ctrl-maint-msg');

  const Sound = window.SoundEngine;
  const Online = window.OnlineService;

  // ---------------- Garage Catalog ----------------
  const CARS = [
    { id: 'sunset', name: 'Sunset GT', cost: 0, icon: '🚗', body: '#ff5e3a', top: '#ff8a5b', side: '#cc3518', stripe: '#ffd23f', glass: '#1a2f4f', glow: '#ff9e44' },
    { id: 'taxi', name: 'Metro Taxi', cost: 120, icon: '🚕', body: '#ffcb05', top: '#ffe45e', side: '#c89200', stripe: '#1a1a1a', glass: '#16283e', glow: '#fff08a' },
    { id: 'mint', name: 'Mint Drift', cost: 280, icon: '🚙', body: '#1cd8a2', top: '#63f5ca', side: '#0f9870', stripe: '#ffffff', glass: '#12293a', glow: '#5effcf' },
    { id: 'police', name: 'Interceptor', cost: 480, icon: '🚓', body: '#1e2942', top: '#f8fbff', side: '#0f1629', stripe: '#38bdf8', glass: '#0e172a', glow: '#60a5fa', siren: true },
    { id: 'cyber', name: 'Cyber Nova', cost: 800, icon: '🏎', body: '#9b2dff', top: '#ff3ec9', side: '#5a13a6', stripe: '#2de2e6', glass: '#0c1328', glow: '#ff4ad8', wing: true },
  ];

  // ---------------- Persistent Local Profile ----------------
  const STORAGE_KEY = 'lane_rush_profile_v1';
  const profile = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        bestScore: Number(saved.bestScore) || 0,
        bankCoins: Number(saved.bankCoins) || 0,
        unlockedCars: Array.isArray(saved.unlockedCars) && saved.unlockedCars.length ? saved.unlockedCars : ['sunset'],
        selectedCar: saved.selectedCar || 'sunset',
        name: saved.name || '',
      };
    } catch (_) {
      return { bestScore: 0, bankCoins: 0, unlockedCars: ['sunset'], selectedCar: 'sunset', name: '' };
    }
  })();

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (_) {}
  }

  function currentCar() {
    return CARS.find((c) => c.id === profile.selectedCar) || CARS[0];
  }

  // ---------------- Theme Palettes ----------------
  const THEMES = {
    day: {
      skyTop: [46, 148, 255],
      skyMid: [110, 208, 255],
      skyBot: [255, 240, 198],
      sun: [255, 242, 166],
      sunGlow: 'rgba(255, 232, 130, 0.45)',
      cityFar: [95, 138, 194],
      cityNear: [56, 88, 135],
      winGlow: 'rgba(255, 245, 196, 0.5)',
      grassA: [76, 191, 92],
      grassB: [62, 173, 78],
      roadA: [58, 65, 82],
      roadB: [50, 56, 72],
      curbA: [240, 68, 56],
      curbB: [250, 250, 252],
      laneLine: 'rgba(255, 255, 255, 0.88)',
      cloud: 'rgba(255, 255, 255, 0.82)',
      lampsLit: false,
      stars: 0,
    },
    sunset: {
      skyTop: [54, 24, 96],
      skyMid: [224, 72, 118],
      skyBot: [255, 178, 92],
      sun: [255, 210, 112],
      sunGlow: 'rgba(255, 125, 75, 0.55)',
      cityFar: [108, 42, 92],
      cityNear: [58, 22, 62],
      winGlow: 'rgba(255, 218, 112, 0.85)',
      grassA: [66, 112, 90],
      grassB: [52, 92, 76],
      roadA: [48, 44, 68],
      roadB: [40, 36, 58],
      curbA: [255, 108, 58],
      curbB: [255, 232, 196],
      laneLine: 'rgba(255, 226, 150, 0.85)',
      cloud: 'rgba(255, 194, 156, 0.52)',
      lampsLit: true,
      stars: 0.35,
    },
    night: {
      skyTop: [9, 10, 32],
      skyMid: [28, 18, 72],
      skyBot: [92, 26, 116],
      sun: [255, 86, 196],
      sunGlow: 'rgba(255, 62, 176, 0.4)',
      cityFar: [34, 24, 76],
      cityNear: [18, 14, 46],
      winGlow: 'rgba(45, 226, 230, 0.85)',
      grassA: [24, 52, 64],
      grassB: [18, 40, 52],
      roadA: [30, 28, 52],
      roadB: [24, 22, 44],
      curbA: [255, 58, 160],
      curbB: [45, 226, 230],
      laneLine: 'rgba(45, 226, 230, 0.88)',
      cloud: 'rgba(130, 88, 196, 0.28)',
      lampsLit: true,
      stars: 0.95,
    },
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function rgb(arr) { return `rgb(${Math.round(arr[0])},${Math.round(arr[1])},${Math.round(arr[2])})`; }
  function lerpRGB(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

  function activeTheme() {
    const forced = liveSettings.theme;
    if (forced && forced !== 'auto' && THEMES[forced]) {
      return THEMES[forced];
    }
    const order = [THEMES.day, THEMES.sunset, THEMES.night];
    const cycle = ((state === 'playing' ? distance : attractTime * 12) / 420) % 3;
    const idx = Math.floor(cycle);
    const nextIdx = (idx + 1) % 3;
    const frac = cycle - idx;
    const t = frac > 0.72 ? (frac - 0.72) / 0.28 : 0;
    const A = order[idx];
    const B = order[nextIdx];
    return {
      skyTop: lerpRGB(A.skyTop, B.skyTop, t),
      skyMid: lerpRGB(A.skyMid, B.skyMid, t),
      skyBot: lerpRGB(A.skyBot, B.skyBot, t),
      sun: lerpRGB(A.sun, B.sun, t),
      sunGlow: t > 0.5 ? B.sunGlow : A.sunGlow,
      cityFar: lerpRGB(A.cityFar, B.cityFar, t),
      cityNear: lerpRGB(A.cityNear, B.cityNear, t),
      winGlow: t > 0.5 ? B.winGlow : A.winGlow,
      grassA: lerpRGB(A.grassA, B.grassA, t),
      grassB: lerpRGB(A.grassB, B.grassB, t),
      roadA: lerpRGB(A.roadA, B.roadA, t),
      roadB: lerpRGB(A.roadB, B.roadB, t),
      curbA: lerpRGB(A.curbA, B.curbA, t),
      curbB: lerpRGB(A.curbB, B.curbB, t),
      laneLine: t > 0.5 ? B.laneLine : A.laneLine,
      cloud: t > 0.5 ? B.cloud : A.cloud,
      lampsLit: t > 0.5 ? B.lampsLit : A.lampsLit,
      stars: lerp(A.stars, B.stars, t),
    };
  }

  // ---------------- Live Owner Settings ----------------
  let liveSettings = {
    maintenance: false,
    maintenanceMessage: 'The owner has paused the game for a quick pit stop. Back soon!',
    announcement: '',
    baseSpeedMultiplier: 1.0,
    obstacleDensity: 1.0,
    doubleCoins: false,
    doubleScore: false,
    theme: 'auto',
  };

  function applyLiveSettings(s) {
    liveSettings = { ...liveSettings, ...s };
    if (liveSettings.announcement) {
      elAnnouncement.textContent = `📢 ${liveSettings.announcement}`;
      elAnnouncement.classList.remove('hidden');
      shell.classList.add('has-announcement');
    } else {
      elAnnouncement.classList.add('hidden');
      shell.classList.remove('has-announcement');
    }

    if (liveSettings.doubleCoins || liveSettings.doubleScore) {
      const parts = [];
      if (liveSettings.doubleCoins) parts.push('2× COINS');
      if (liveSettings.doubleScore) parts.push('2× SCORE');
      elHudEvent2x.textContent = parts.join(' · ');
      elHudEvent2x.classList.remove('hidden');
    } else {
      elHudEvent2x.classList.add('hidden');
    }

    elMaintText.textContent =
      liveSettings.maintenanceMessage || 'The owner has temporarily paused the game. Check back soon!';
    if (liveSettings.maintenance && !Online.isOwnerUnlocked) {
      if (state === 'playing') pauseGame();
      ovMaintenance.classList.remove('hidden');
    } else {
      ovMaintenance.classList.add('hidden');
    }
  }

  // ---------------- World Constants & State ----------------
  const LANE_W = 3.0;
  const ROAD_HALF = 4.65;
  const SPAWN_Z = 155;
  const DESPAWN_Z = -14;
  const BASE_SPEED = 36;
  const MAX_SPEED = 86;

  let vw = 1280;
  let vh = 720;
  let isPortrait = false;

  let state = 'start'; // 'start' | 'playing' | 'paused' | 'gameover'
  let attractTime = 0;
  let score = 0;
  let runCoins = 0;
  let distance = 0;
  let speed = BASE_SPEED;
  let worldScroll = 0;
  let nextSpawnDist = 28;
  let nearMissCooldown = 0;
  let lastCrashReason = '';
  let scoreSubmitted = false;
  let shakeMag = 0;
  let flashAlpha = 0;
  let flashColor = '#ffffff';
  let hitStop = 0;
  let combo = 0;
  let comboTimer = 0;

  // Player Physics
  const player = {
    lane: 0, // -1, 0, +1
    x: 0,
    vx: 0,
    y: 0,
    vy: 0,
    tilt: 0,
    duckTimer: 0,
    jumpBuffer: 0,
    invulnTimer: 0,
    wheelSpin: 0,
    airFromRamp: false,
  };

  // Active Power-ups
  const power = {
    magnet: 0,
    shield: 0,
    turbo: 0,
    double: 0,
  };
  const POWER_MAX = { magnet: 10, shield: 15, turbo: 5.5, double: 10 };

  let entities = []; // obstacles, ramps, coins, powerups
  let particles = [];
  let popups = [];
  let props = []; // roadside trees, lamps, buildings, arches
  let speedLines = [];
  let stars = [];
  let clouds = [];

  // Build static skyline, stars, clouds
  const skylineFar = [];
  const skylineNear = [];
  for (let i = 0; i < 28; i++) {
    skylineFar.push({
      x: i / 28,
      w: 0.03 + Math.random() * 0.04,
      h: 0.1 + Math.random() * 0.22,
    });
  }
  for (let i = 0; i < 24; i++) {
    skylineNear.push({
      x: i / 24,
      w: 0.025 + Math.random() * 0.045,
      h: 0.07 + Math.random() * 0.16,
      lit: Math.floor(Math.random() * 100),
    });
  }
  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random(),
      y: Math.random() * 0.42,
      r: 0.8 + Math.random() * 1.8,
      tw: Math.random() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 7; i++) {
    clouds.push({
      x: Math.random() * 1.2 - 0.1,
      y: 0.08 + Math.random() * 0.2,
      s: 0.65 + Math.random() * 0.75,
      spd: 0.008 + Math.random() * 0.01,
    });
  }

  function initProps() {
    props = [];
    for (let z = 0; z < SPAWN_Z + 10; z += 14) {
      spawnPropRow(z);
    }
  }

  function spawnPropRow(z) {
    // Trees & lamp posts
    for (const side of [-1, 1]) {
      const kind = Math.random() < 0.34 ? 'lamp' : 'tree';
      props.push({
        kind,
        side,
        x: side * (ROAD_HALF + (kind === 'lamp' ? 1.15 : 2.3 + Math.random() * 1.8)),
        z,
        h: kind === 'tree' ? 2.8 + Math.random() * 1.8 : 5.4,
        hue: Math.random() < 0.5 ? '#2ec27e' : '#33d17a',
      });
      if (Math.random() < 0.45) {
        props.push({
          kind: 'building',
          side,
          x: side * (ROAD_HALF + 8.5 + Math.random() * 6.5),
          z: z + Math.random() * 4,
          w: 4.5 + Math.random() * 3.5,
          h: 6 + Math.random() * 13,
          d: 5.5 + Math.random() * 3.5,
          tint: Math.floor(Math.random() * 3),
        });
      }
    }
    if (Math.random() < 0.08 && z > 20) {
      props.push({ kind: 'arch', x: 0, z, h: 6.2 });
    }
  }

  // ---------------- Resize & Projection ----------------
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    isPortrait = vh > vw * 1.05;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function cameraState() {
    const speedRatio = clamp((speed - BASE_SPEED) / (MAX_SPEED - BASE_SPEED), 0, 1);
    const turboBoost = power.turbo > 0 ? 0.16 : 0;
    const camX = player.x * 0.42;
    const camY = (isPortrait ? 4.35 : 3.65) + player.y * 0.42;
    const camZ = (isPortrait ? -9.5 : -6.9) - speedRatio * 0.7 - (power.turbo > 0 ? 0.65 : 0);
    const horizonY = vh * (isPortrait ? 0.4 : 0.34);
    const fovBase = isPortrait ? vw * 0.96 : Math.min(vw * 0.85, vh * 0.96);
    const fov = fovBase * (1 - speedRatio * 0.08 - turboBoost);
    return { camX, camY, camZ, horizonY, fov };
  }

  function project(x, y, z, cam) {
    const dz = z - cam.camZ;
    if (dz <= 0.35) return null;
    const scale = cam.fov / dz;
    return {
      x: vw * 0.5 + (x - cam.camX) * scale,
      y: cam.horizonY + (cam.camY - y) * scale,
      scale,
      dz,
    };
  }

  // ---------------- 3D Drawing Primitives ----------------
  function poly(pts, fill, stroke = null, lineW = 1) {
    if (!pts || pts.some((p) => !p)) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.stroke();
    }
  }

  function drawBox3D(x, y, z, w, h, d, colors, cam, stroke = 'rgba(0,0,0,0.22)') {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const flb = project(x - hw, y, z - hd, cam);
    const frb = project(x + hw, y, z - hd, cam);
    const frt = project(x + hw, y + h, z - hd, cam);
    const flt = project(x - hw, y + h, z - hd, cam);

    const blb = project(x - hw, y, z + hd, cam);
    const brb = project(x + hw, y, z + hd, cam);
    const brt = project(x + hw, y + h, z + hd, cam);
    const blt = project(x - hw, y + h, z + hd, cam);

    if (!flb || !frb || !frt || !flt || !blb || !brb || !brt || !blt) return;
    const lw = clamp(flb.scale * 0.025, 0.7, 2);

    // Visible side face
    if (cam.camX < x - hw) {
      poly([blb, flb, flt, blt], colors.side || colors.front, stroke, lw);
    } else if (cam.camX > x + hw) {
      poly([frb, brb, brt, frt], colors.side || colors.front, stroke, lw);
    }
    // Top face
    if (cam.camY > y + h) {
      poly([flt, frt, brt, blt], colors.top || colors.front, stroke, lw);
    }
    // Front face (closest to camera)
    poly([flb, frb, frt, flt], colors.front, stroke, lw);
  }

  // ---------------- Particles & Popups ----------------
  function spawnBurst(x, y, z, color, count = 10, spd = 5) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const mag = (0.4 + Math.random() * 0.8) * spd;
      particles.push({
        x, y, z,
        vx: Math.cos(ang) * mag,
        vy: 1.5 + Math.random() * spd * 0.9,
        vz: (Math.random() - 0.5) * mag * 0.6,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 0.12 + Math.random() * 0.16,
      });
    }
  }

  function addPopup(text, color = '#ffd23f', yOffset = 2.6) {
    popups.push({
      text,
      color,
      x: player.x,
      y: player.y + yOffset,
      z: 0.5,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  // ---------------- Reset & Game Flow ----------------
  function updateStartCard() {
    elStartBest.textContent = profile.bestScore.toLocaleString();
    elStartCoins.textContent = profile.bankCoins.toLocaleString();
    elStartCar.textContent = currentCar().icon;
    elBtnMute.textContent = Sound.muted ? '🔇' : '🔊';
  }

  function resetRun() {
    score = 0;
    runCoins = 0;
    distance = 0;
    speed = BASE_SPEED * liveSettings.baseSpeedMultiplier;
    nextSpawnDist = 26;
    nearMissCooldown = 0;
    scoreSubmitted = false;
    shakeMag = 0;
    flashAlpha = 0;
    hitStop = 0;
    combo = 0;
    comboTimer = 0;

    player.lane = 0;
    player.x = 0;
    player.vx = 0;
    player.y = 0;
    player.vy = 0;
    player.tilt = 0;
    player.duckTimer = 0;
    player.jumpBuffer = 0;
    player.invulnTimer = 0;
    player.airFromRamp = false;

    power.magnet = 0;
    power.shield = 0;
    power.turbo = 0;
    power.double = 0;

    entities = [];
    particles = [];
    popups = [];
    speedLines = [];
    initProps();
  }

  function startGame() {
    if (liveSettings.maintenance && !Online.isOwnerUnlocked) {
      ovMaintenance.classList.remove('hidden');
      return;
    }
    Sound.uiClick();
    resetRun();
    state = 'playing';
    ovStart.classList.add('hidden');
    ovGameOver.classList.add('hidden');
    ovPause.classList.add('hidden');
    ovGarage.classList.add('hidden');
    ovLeaderboard.classList.add('hidden');
    elBtnPause.classList.remove('hidden');
    elSpeedBadge.classList.remove('hidden');
    Sound.startEngine();
    Sound.startMusic();
  }

  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    ovPause.classList.remove('hidden');
    Sound.stopMusic();
    Sound.stopEngine();
  }

  function resumeGame() {
    if (state !== 'paused') return;
    if (liveSettings.maintenance && !Online.isOwnerUnlocked) return;
    Sound.uiClick();
    state = 'playing';
    ovPause.classList.add('hidden');
    Sound.startEngine();
    Sound.startMusic();
  }

  function goHome() {
    Sound.uiClick();
    Sound.stopMusic();
    Sound.stopEngine();
    state = 'start';
    resetRun();
    ovPause.classList.add('hidden');
    ovGameOver.classList.add('hidden');
    ovGarage.classList.add('hidden');
    ovLeaderboard.classList.add('hidden');
    ovStart.classList.remove('hidden');
    elBtnPause.classList.add('hidden');
    elSpeedBadge.classList.add('hidden');
    elPowerTray.innerHTML = '';
    updateStartCard();
  }

  function triggerGameOver(reason) {
    state = 'gameover';
    lastCrashReason = reason;
    Sound.stopMusic();
    Sound.stopEngine();
    Sound.crash();
    shakeMag = 24;
    flashAlpha = 0.6;
    flashColor = '#ff384c';
    spawnBurst(player.x, player.y + 0.9, 0, '#ff6b2b', 22, 9);
    spawnBurst(player.x, player.y + 1.0, 0, '#ffd23f', 14, 7);

    const finalScore = Math.round(score);
    const isNewBest = finalScore > profile.bestScore;
    if (isNewBest) profile.bestScore = finalScore;
    profile.bankCoins += runCoins;
    saveProfile();

    elGoBestBadge.classList.toggle('hidden', !isNewBest);
    elGoReason.textContent = reason;
    elGoScore.textContent = finalScore.toLocaleString();
    elGoDist.textContent = `${Math.round(distance)}m`;
    elGoCoins.textContent = `+${runCoins}`;
    elPlayerName.value = profile.name || '';
    elBtnSubmitScore.disabled = false;
    elBtnSubmitScore.textContent = 'Save';
    elSubmitMsg.textContent = '';

    elBtnPause.classList.add('hidden');
    elSpeedBadge.classList.add('hidden');
    elPowerTray.innerHTML = '';
    updateStartCard();

    setTimeout(() => {
      if (state === 'gameover') ovGameOver.classList.remove('hidden');
    }, 420);
  }

  // ---------------- Smart Fair Spawner ----------------
  const TRAFFIC_COLORS = [
    { front: '#3a86ff', top: '#72a8ff', side: '#1f5ec2' },
    { front: '#ef476f', top: '#ff7fa0', side: '#b8254a' },
    { front: '#06d6a0', top: '#5df2ca', side: '#049b74' },
    { front: '#ff9f1c', top: '#ffc46b', side: '#c87200' },
    { front: '#e2e8f0', top: '#ffffff', side: '#94a3b8' },
    { front: '#8338ec', top: '#b17aff', side: '#581cb0' },
  ];

  function spawnCoinLine(lane, startZ, count, spacing = 3.2, elevated = false) {
    for (let i = 0; i < count; i++) {
      const y = elevated ? 2.4 + Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 1.4 : 0.75;
      entities.push({
        type: 'coin',
        lane,
        x: lane * LANE_W,
        y,
        z: startZ + i * spacing,
        spin: i * 0.45,
      });
    }
  }

  function spawnPattern() {
    const z = SPAWN_Z;
    const lanes = [-1, 0, 1];
    // Shuffle lanes helper
    const shuffled = [...lanes].sort(() => Math.random() - 0.5);
    const diff = clamp(distance / 900, 0, 1);

    // Choose a guaranteed-solvable Subway Surfers pattern
    const roll = Math.random();

    if (roll < 0.14) {
      // Speed ramp launch lane + bonus elevated coins + traffic in other lanes
      const rampLane = shuffled[0];
      entities.push({ type: 'ramp', lane: rampLane, x: rampLane * LANE_W, y: 0, z });
      spawnCoinLine(rampLane, z + 5, 5, 3.6, true);
      if (Math.random() < 0.75) {
        const blockLane = shuffled[1];
        entities.push(makeVehicle(blockLane, z + 10));
      }
      if (diff > 0.3 && Math.random() < 0.55) {
        entities.push(makeVehicle(shuffled[2], z + 2));
      }
      return 34;
    }

    if (roll < 0.32) {
      // Low jumpable barrier row (1 or 2 lanes) with arc coins over it!
      const bCount = Math.random() < 0.45 + diff * 0.25 ? 2 : 1;
      for (let i = 0; i < bCount; i++) {
        const ln = shuffled[i];
        entities.push({ type: 'barrier', lane: ln, x: ln * LANE_W, y: 0, z });
        if (i === 0) spawnCoinLine(ln, z - 3, 3, 3.0, true);
      }
      if (bCount === 1 && Math.random() < 0.55) {
        entities.push(makeVehicle(shuffled[1], z + 4));
      }
      return 24;
    }

    if (roll < 0.48) {
      // Overhead clearance gate (DUCK underneath!)
      const gLane = shuffled[0];
      entities.push({ type: 'gate', lane: gLane, x: gLane * LANE_W, y: 0, z });
      spawnCoinLine(gLane, z - 3, 4, 2.8, false);
      if (Math.random() < 0.65) {
        entities.push(makeVehicle(shuffled[1], z + 2));
      }
      if (diff > 0.4 && Math.random() < 0.45) {
        entities.push({ type: 'barrier', lane: shuffled[2], x: shuffled[2] * LANE_W, y: 0, z });
      }
      return 26;
    }

    // Classic Subway Surfers traffic dodge wave (always leaves >= 1 completely open lane!)
    const blockers = Math.random() < 0.42 + diff * 0.38 ? 2 : 1;
    for (let i = 0; i < blockers; i++) {
      const ln = shuffled[i];
      entities.push(makeVehicle(ln, z + i * (Math.random() < 0.5 ? 0 : 7)));
    }
    const openLane = shuffled[blockers];
    if (Math.random() < 0.8) {
      spawnCoinLine(openLane, z - 4, 4 + Math.floor(Math.random() * 3), 3.3, false);
    }

    // Occasional power-up in an open lane
    if (Math.random() < 0.16) {
      const types = ['magnet', 'shield', 'turbo', 'double'];
      const pType = types[Math.floor(Math.random() * types.length)];
      entities.push({
        type: 'powerup',
        pType,
        lane: openLane,
        x: openLane * LANE_W,
        y: 1.15,
        z: z + 11,
        bob: Math.random() * Math.PI * 2,
      });
    }

    return 24 + Math.random() * 6;
  }

  function makeVehicle(lane, z) {
    const r = Math.random();
    const pal = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
    if (r < 0.2) {
      return { type: 'bus', lane, x: lane * LANE_W, y: 0, z, w: 2.25, h: 2.8, d: 6.4, color: { front: '#f9c74f', top: '#ffe082', side: '#d99b1e' }, relSpeed: 6, passed: false };
    }
    if (r < 0.46) {
      return { type: 'truck', lane, x: lane * LANE_W, y: 0, z, w: 2.2, h: 2.45, d: 5.2, color: { front: '#e9ecef', top: '#ffffff', side: '#adb5bd' }, cab: pal, relSpeed: 8, passed: false };
    }
    return { type: 'car', lane, x: lane * LANE_W, y: 0, z, w: 1.98, h: 1.48, d: 3.9, color: pal, relSpeed: 10 + Math.random() * 6, passed: false };
  }

  // ---------------- Controls ----------------
  function moveLane(dir) {
    if (state !== 'playing') return;
    const target = clamp(player.lane + dir, -1, 1);
    if (target !== player.lane) {
      player.lane = target;
      Sound.laneSwitch(dir);
      spawnBurst(player.x, 0.2, -1.2, 'rgba(220,230,255,0.7)', 4, 2.2);
    }
  }

  function triggerJump() {
    if (state !== 'playing') return;
    player.duckTimer = 0;
    if (player.y <= 0.08) {
      player.vy = 13.8;
      player.airFromRamp = false;
      Sound.jump();
      spawnBurst(player.x, 0.1, -1.0, '#ffd23f', 6, 3);
    } else {
      player.jumpBuffer = 0.16;
    }
  }

  function triggerDuck() {
    if (state !== 'playing') return;
    if (player.y > 0.15) {
      // Fast slam down!
      player.vy = Math.min(player.vy, -24);
    }
    player.duckTimer = 0.68;
    Sound.duck();
  }

  window.addEventListener('keydown', (e) => {
    // Owner shortcut: Ctrl + Shift + O
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      openOwnerPanel();
      return;
    }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      moveLane(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      moveLane(1);
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      e.preventDefault();
      if (state === 'start') startGame();
      else triggerJump();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      triggerDuck();
    } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (state === 'playing') pauseGame();
      else if (state === 'paused') resumeGame();
    } else if (e.key === 'Enter' && state === 'gameover') {
      startGame();
    }
  });

  // Mobile Swipe Controls
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 0) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchActive = true;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (!touchActive || state !== 'playing' || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) < 28 && Math.abs(dy) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      moveLane(dx > 0 ? 1 : -1);
    } else {
      if (dy < 0) triggerJump();
      else triggerDuck();
    }
    touchActive = false;
  }, { passive: true });

  canvas.addEventListener('touchend', () => { touchActive = false; }, { passive: true });

  // ---------------- Update Loop ----------------
  function updatePowerUI() {
    const defs = [
      { key: 'turbo', label: '⚡ TURBO', color: '#ff7b29' },
      { key: 'magnet', label: '🧲 MAGNET', color: '#ff3ea5' },
      { key: 'shield', label: '🛡 SHIELD', color: '#2de2e6' },
      { key: 'double', label: '✨ 2× SCORE', color: '#ffd23f' },
    ];
    let html = '';
    for (const d of defs) {
      if (power[d.key] > 0) {
        const pct = clamp((power[d.key] / POWER_MAX[d.key]) * 100, 0, 100);
        html += `<div class="pu-chip"><span style="white-space:nowrap">${d.label}</span><div class="pu-bar"><div class="pu-fill" style="width:${pct}%;background:${d.color}"></div></div></div>`;
      }
    }
    elPowerTray.innerHTML = html;
  }

  function update(dt) {
    attractTime += dt;
    if (hitStop > 0) {
      hitStop -= dt;
      return;
    }

    // Gentle clouds always drift
    for (const c of clouds) {
      c.x += c.spd * dt;
      if (c.x > 1.25) c.x = -0.25;
    }

    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 56);
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.9);

    if (state === 'start') {
      const demoSpeed = 24;
      worldScroll += demoSpeed * dt;
      player.wheelSpin += demoSpeed * dt * 2;
      player.lane = Math.round(Math.sin(attractTime * 0.55) * 0.9);
      player.x = lerp(player.x, player.lane * LANE_W, clamp(dt * 4, 0, 1));
      player.tilt = lerp(player.tilt, (player.lane * LANE_W - player.x) * 0.08, clamp(dt * 6, 0, 1));
      updateProps(demoSpeed * dt);
      return;
    }

    if (state !== 'playing') {
      updateParticles(dt);
      return;
    }

    // Power-up timers
    for (const k of Object.keys(power)) {
      if (power[k] > 0) power[k] = Math.max(0, power[k] - dt);
    }
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.duckTimer > 0) player.duckTimer -= dt;
    if (player.jumpBuffer > 0) player.jumpBuffer -= dt;
    if (nearMissCooldown > 0) nearMissCooldown -= dt;
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 0;
    }

    // Progressive speed curve (scaled by owner's live multiplier!)
    const targetSpeed = clamp(
      (BASE_SPEED + distance * 0.022) * liveSettings.baseSpeedMultiplier,
      BASE_SPEED * 0.5,
      MAX_SPEED * Math.max(1, liveSettings.baseSpeedMultiplier)
    );
    const activeSpeed = power.turbo > 0 ? targetSpeed * 1.48 : targetSpeed;
    speed = lerp(speed, activeSpeed, clamp(dt * 3.5, 0, 1));
    Sound.updateEngine(clamp((speed - BASE_SPEED) / (MAX_SPEED - BASE_SPEED), 0, 1), power.turbo > 0);

    const dz = speed * dt;
    worldScroll += dz;
    distance += dz * 0.6;

    const scoreMult = (power.double > 0 ? 2 : 1) * (liveSettings.doubleScore ? 2 : 1) * (power.turbo > 0 ? 1.5 : 1);
    score += dz * 0.9 * scoreMult;

    // Smooth snappy lane switching
    const targetX = player.lane * LANE_W;
    const dx = targetX - player.x;
    player.x += dx * clamp(dt * 15, 0, 1);
    player.tilt = lerp(player.tilt, clamp(dx * 0.14, -0.35, 0.35), clamp(dt * 12, 0, 1));
    player.wheelSpin += dz * 2.2;

    // Vertical jump physics
    if (player.y > 0 || player.vy > 0) {
      const grav = player.airFromRamp ? 24 : 38;
      player.vy -= grav * dt;
      player.y += player.vy * dt;
      if (player.y <= 0) {
        player.y = 0;
        player.vy = 0;
        player.airFromRamp = false;
        spawnBurst(player.x, 0.1, -0.8, 'rgba(255,255,255,0.65)', 5, 2.5);
        if (player.jumpBuffer > 0) {
          player.jumpBuffer = 0;
          triggerJump();
        }
      }
    }

    // Turbo flame trail
    if (power.turbo > 0 && Math.random() < 0.85) {
      particles.push({
        x: player.x + (Math.random() - 0.5) * 0.9,
        y: player.y + 0.38,
        z: -1.7,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.5 + Math.random() * 1.5,
        vz: -8,
        color: Math.random() < 0.5 ? '#ff6b2b' : '#ffd23f',
        life: 0.25,
        maxLife: 0.25,
        size: 0.24,
      });
    }

    // Speed lines
    if (speed > 48 || power.turbo > 0) {
      if (Math.random() < (power.turbo > 0 ? 0.9 : 0.45)) {
        const ang = Math.random() * Math.PI * 2;
        speedLines.push({
          ang,
          r: 0.14 + Math.random() * 0.1,
          len: 0.08 + Math.random() * 0.16,
          spd: 1.6 + Math.random() * 1.2,
        });
      }
    }
    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].r += speedLines[i].spd * dt;
      if (speedLines[i].r > 1.2) speedLines.splice(i, 1);
    }

    // Roadside props
    updateProps(dz);

    // Spawn waves
    nextSpawnDist -= dz;
    if (nextSpawnDist <= 0) {
      const baseGap = spawnPattern();
      nextSpawnDist = clamp(baseGap / Math.max(0.6, liveSettings.obstacleDensity), 16, 48);
    }

    // Entities & collisions
    const pHalfW = 0.78;
    const pHeight = player.duckTimer > 0 ? 0.82 : 1.45;
    const coinMult = liveSettings.doubleCoins ? 2 : 1;

    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      const extraZ = e.relSpeed ? e.relSpeed * dt : 0;
      e.z -= dz + extraZ;

      if (e.z < DESPAWN_Z) {
        entities.splice(i, 1);
        continue;
      }

      if (e.type === 'coin') {
        e.spin += dt * 4.2;
        // Magnet pulls coins from all lanes!
        if (power.magnet > 0 && e.z > -2 && e.z < 22) {
          const mx = player.x - e.x;
          const my = player.y + 0.9 - e.y;
          const mz = 0 - e.z;
          const dist = Math.hypot(mx, my, mz) || 1;
          const pull = 34 * dt;
          e.x += (mx / dist) * pull;
          e.y += (my / dist) * pull;
          e.z += (mz / dist) * pull * 0.5;
        }
        if (
          Math.abs(e.z) < 2.1 &&
          Math.abs(e.x - player.x) < 1.35 &&
          Math.abs(e.y - (player.y + 0.85)) < 1.55
        ) {
          runCoins += coinMult;
          score += 15 * scoreMult;
          Sound.coin();
          spawnBurst(e.x, e.y, e.z, '#ffd23f', 6, 4);
          entities.splice(i, 1);
        }
        continue;
      }

      if (e.type === 'powerup') {
        e.bob += dt * 4;
        if (
          Math.abs(e.z) < 2.1 &&
          Math.abs(e.x - player.x) < 1.45 &&
          Math.abs(e.y - (player.y + 0.9)) < 1.75
        ) {
          power[e.pType] = POWER_MAX[e.pType];
          Sound.powerUp();
          flashAlpha = 0.25;
          flashColor = e.pType === 'shield' ? '#2de2e6' : e.pType === 'turbo' ? '#ff7b29' : '#ffd23f';
          spawnBurst(e.x, e.y, e.z, flashColor, 14, 6);
          const names = { magnet: '🧲 MAGNET!', shield: '🛡 SHIELD!', turbo: '⚡ TURBO BLAST!', double: '✨ 2× SCORE!' };
          addPopup(names[e.pType], flashColor);
          entities.splice(i, 1);
        }
        continue;
      }

      if (e.type === 'ramp') {
        if (Math.abs(e.z) < 2.4 && Math.abs(e.x - player.x) < 1.45 && player.y < 0.8) {
          player.vy = 18.5;
          player.airFromRamp = true;
          score += 80 * scoreMult;
          Sound.rampBoost();
          shakeMag = 7;
          spawnBurst(e.x, 0.4, e.z, '#2de2e6', 14, 6);
          addPopup('🚀 AIR BOOST! +80', '#2de2e6');
          entities.splice(i, 1);
        }
        continue;
      }

      // Near-miss reward for vehicles
      if ((e.type === 'car' || e.type === 'truck' || e.type === 'bus') && !e.passed && e.z < -0.2) {
        e.passed = true;
        const laneDiff = Math.abs(e.x - player.x);
        if (laneDiff > 1.7 && laneDiff < 3.6 && nearMissCooldown <= 0 && player.y < 2.0) {
          nearMissCooldown = 0.45;
          combo = Math.min(combo + 1, 8);
          comboTimer = 4.0;
          const bonus = (50 + combo * 10) * scoreMult;
          score += bonus;
          Sound.nearMiss();
          spawnBurst(player.x + Math.sign(e.x - player.x) * 1.1, player.y + 0.8, 0, '#fff2a6', 8, 5);
          addPopup(combo > 1 ? `🔥 NEAR MISS ×${combo}!` : '⚡ NEAR MISS +50!', '#ffe066');
        }
      }

      // Collision checks for solid obstacles
      const halfD = e.type === 'car' || e.type === 'truck' || e.type === 'bus' ? e.d * 0.46 : 0.72;
      const halfW = (e.w || 2.1) * 0.44;
      const zHit = Math.abs(e.z) < halfD + 1.25;
      const xHit = Math.abs(e.x - player.x) < halfW + pHalfW;

      if (!zHit || !xHit) continue;

      let collided = false;
      let reason = 'Watch the traffic!';

      if (e.type === 'barrier') {
        if (player.y < 0.95) {
          collided = true;
          reason = 'Jump over orange barriers with ↑ or Space!';
        }
      } else if (e.type === 'gate') {
        // Overhead gate leaves room underneath if ducking (player top <= 0.98)
        if (player.y + pHeight > 1.02 && player.y < 2.85) {
          collided = true;
          reason = 'Duck under overhead gates with ↓ or S!';
        }
      } else {
        // Vehicle
        if (player.y < e.h - 0.15) {
          collided = true;
          reason = `Smacked a ${e.type}! Switch lanes with ← / →.`;
        }
      }

      if (!collided) continue;

      // Turbo smashes straight through!
      if (power.turbo > 0) {
        score += 120 * scoreMult;
        shakeMag = 10;
        spawnBurst(e.x, 1.0, e.z, '#ff9f1c', 18, 8);
        addPopup('💥 SMASH +120!', '#ff9f1c');
        Sound.nearMiss();
        entities.splice(i, 1);
        continue;
      }

      // Shield absorbs one hit!
      if (power.shield > 0) {
        power.shield = 0;
        player.invulnTimer = 1.1;
        shakeMag = 14;
        hitStop = 0.05;
        flashAlpha = 0.45;
        flashColor = '#2de2e6';
        Sound.shieldBreak();
        spawnBurst(e.x, 1.1, e.z, '#2de2e6', 20, 8);
        addPopup('🛡 SHIELD SAVED YOU!', '#2de2e6');
        entities.splice(i, 1);
        continue;
      }

      if (player.invulnTimer > 0) continue;

      triggerGameOver(reason);
      return;
    }

    updateParticles(dt);

    // Update HUD
    elHudScore.textContent = Math.round(score).toLocaleString();
    elHudCoins.textContent = runCoins.toLocaleString();
    elSpeedNum.textContent = Math.round(speed * 2.45);
    updatePowerUI();
  }

  function updateProps(dz) {
    let maxZ = 0;
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i];
      p.z -= dz;
      if (p.z > maxZ) maxZ = p.z;
      if (p.z < DESPAWN_Z) props.splice(i, 1);
    }
    while (maxZ < SPAWN_Z) {
      maxZ += 14;
      spawnPropRow(maxZ);
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vy -= 14 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y += dt * 1.9;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  // ---------------- Rendering ----------------
  function render() {
    const theme = activeTheme();
    const cam = cameraState();

    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
    }

    // 1. Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, cam.horizonY + 12);
    sky.addColorStop(0, rgb(theme.skyTop));
    sky.addColorStop(0.58, rgb(theme.skyMid));
    sky.addColorStop(1, rgb(theme.skyBot));
    ctx.fillStyle = sky;
    ctx.fillRect(-30, -30, vw + 60, cam.horizonY + 45);

    // 2. Stars
    if (theme.stars > 0.05) {
      for (const s of stars) {
        const a = theme.stars * (0.55 + 0.45 * Math.sin(attractTime * 2.5 + s.tw));
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * vw, s.y * vh, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Sun / Synthwave Horizon Orb
    const sunX = vw * 0.5;
    const sunY = cam.horizonY - vh * 0.055;
    const sunR = Math.min(vw, vh) * 0.11;
    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 2.6);
    glow.addColorStop(0, theme.sunGlow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgb(theme.sun);
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // 4. Stylized Clouds
    ctx.fillStyle = theme.cloud;
    for (const c of clouds) {
      const cx = c.x * vw;
      const cy = c.y * vh;
      const cr = 26 * c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.arc(cx + cr * 0.9, cy + cr * 0.12, cr * 0.78, 0, Math.PI * 2);
      ctx.arc(cx - cr * 0.85, cy + cr * 0.16, cr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Distant City Skyline (Parallax)
    const farShift = (player.x * 0.008) % 1;
    ctx.fillStyle = rgb(theme.cityFar);
    for (const b of skylineFar) {
      const bx = ((b.x - farShift + 1.5) % 1.0 - 0.05) * vw;
      const bh = b.h * vh;
      ctx.fillRect(bx, cam.horizonY - bh, b.w * vw + 2, bh + 4);
    }

    const nearShift = (player.x * 0.018) % 1;
    for (const b of skylineNear) {
      const bx = ((b.x - nearShift + 1.5) % 1.0 - 0.05) * vw;
      const bw = b.w * vw + 2;
      const bh = b.h * vh;
      ctx.fillStyle = rgb(theme.cityNear);
      ctx.fillRect(bx, cam.horizonY - bh, bw, bh + 4);
      // Glowing tiny windows
      ctx.fillStyle = theme.winGlow;
      const cols = Math.max(2, Math.floor(bw / 11));
      const rows = Math.max(2, Math.floor(bh / 14));
      for (let r = 0; r < rows; r += 2) {
        for (let c = 0; c < cols; c++) {
          if ((r * 7 + c * 13 + b.lit) % 3 === 0) {
            ctx.fillRect(bx + 4 + c * 10, cam.horizonY - bh + 6 + r * 12, 4, 5);
          }
        }
      }
    }

    // 6. Road, Curbs & Grass Strips
    drawRoad(cam, theme);

    // 7. Painter-Sorted 3D World Objects (Props + Entities + Player)
    const renderList = [];
    for (const p of props) renderList.push({ z: p.z, draw: () => drawProp(p, cam, theme) });
    for (const e of entities) renderList.push({ z: e.z, draw: () => drawEntity(e, cam) });
    renderList.push({ z: 0, draw: () => drawPlayer(cam) });
    renderList.sort((a, b) => b.z - a.z);

    for (const item of renderList) item.draw();

    // 8. 3D Particles
    for (const pt of particles) {
      const p = project(pt.x, pt.y, pt.z, cam);
      if (!p) continue;
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      const rad = Math.max(2, pt.size * p.scale);
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. Speed Lines
    if (speedLines.length > 0) {
      const cx = vw * 0.5;
      const cy = cam.horizonY + vh * 0.08;
      const diag = Math.hypot(vw, vh) * 0.65;
      ctx.strokeStyle = power.turbo > 0 ? 'rgba(255,220,120,0.48)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = power.turbo > 0 ? 3 : 2;
      for (const sl of speedLines) {
        const r1 = sl.r * diag;
        const r2 = (sl.r + sl.len) * diag;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sl.ang) * r1, cy + Math.sin(sl.ang) * r1);
        ctx.lineTo(cx + Math.cos(sl.ang) * r2, cy + Math.sin(sl.ang) * r2);
        ctx.stroke();
      }
    }

    // 10. Floating Score Popups
    ctx.textAlign = 'center';
    for (const pop of popups) {
      const p = project(pop.x, pop.y, pop.z, cam);
      if (!p) continue;
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(clamp(p.scale * 0.36, 18, 30))}px Fredoka, Outfit, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(pop.text, p.x, p.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;

    // 11. Screen Flash
    if (flashAlpha > 0.01) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = flashAlpha;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawRoad(cam, theme) {
    const segLen = 5.0;
    const offset = worldScroll % segLen;
    const maxZ = SPAWN_Z;

    // Fill far horizon ground base
    ctx.fillStyle = rgb(theme.grassB);
    ctx.fillRect(-30, cam.horizonY, vw + 60, vh - cam.horizonY + 40);

    for (let z = maxZ; z >= -8; z -= segLen) {
      const z1 = Math.max(-5.5, z - offset);
      const z2 = z1 + segLen;
      const alt = Math.floor((z + worldScroll) / segLen) % 2 === 0;

      const lFar = project(-ROAD_HALF, 0, z2, cam);
      const rFar = project(ROAD_HALF, 0, z2, cam);
      const lNear = project(-ROAD_HALF, 0, z1, cam);
      const rNear = project(ROAD_HALF, 0, z1, cam);
      if (!lFar || !rFar || !lNear || !rNear) continue;

      // Grass stripe across full width
      ctx.fillStyle = alt ? rgb(theme.grassA) : rgb(theme.grassB);
      ctx.fillRect(-30, rFar.y, vw + 60, rNear.y - rFar.y + 1.5);

      // Curb edges
      const curbW = 0.65;
      const lcFar = project(-ROAD_HALF - curbW, 0, z2, cam);
      const rcFar = project(ROAD_HALF + curbW, 0, z2, cam);
      const lcNear = project(-ROAD_HALF - curbW, 0, z1, cam);
      const rcNear = project(ROAD_HALF + curbW, 0, z1, cam);
      const curbColor = alt ? rgb(theme.curbA) : rgb(theme.curbB);
      poly([lcFar, lFar, lNear, lcNear], curbColor);
      poly([rFar, rcFar, rcNear, rNear], curbColor);

      // Asphalt surface
      poly([lFar, rFar, rNear, lNear], alt ? rgb(theme.roadA) : rgb(theme.roadB));

      // Dashed lane dividers
      if (alt) {
        const dashZ1 = z1 + 0.5;
        const dashZ2 = z2 - 0.8;
        ctx.fillStyle = theme.laneLine;
        for (const divX of [-LANE_W * 0.5, LANE_W * 0.5]) {
          const d1 = project(divX - 0.1, 0.01, dashZ1, cam);
          const d2 = project(divX + 0.1, 0.01, dashZ1, cam);
          const d3 = project(divX + 0.1, 0.01, dashZ2, cam);
          const d4 = project(divX - 0.1, 0.01, dashZ2, cam);
          poly([d1, d2, d3, d4], theme.laneLine);
        }
      }
    }
  }

  function drawProp(p, cam, theme) {
    if (p.kind === 'tree') {
      drawBox3D(p.x, 0, p.z, 0.45, p.h * 0.5, 0.45, { front: '#7c4d25', top: '#945f32', side: '#5a3618' }, cam, null);
      const top = project(p.x, p.h * 0.72, p.z, cam);
      if (top) {
        const r = Math.max(2, 1.35 * top.scale);
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(top.x, top.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(top.x - r * 0.25, top.y - r * 0.25, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'lamp') {
      drawBox3D(p.x, 0, p.z, 0.2, p.h, 0.2, { front: '#5f6c84', top: '#8090ad', side: '#3d4759' }, cam, null);
      const armX = p.x - p.side * 1.1;
      const bulb = project(armX, p.h, p.z, cam);
      const postTop = project(p.x, p.h, p.z, cam);
      if (bulb && postTop) {
        ctx.strokeStyle = '#6f7e98';
        ctx.lineWidth = clamp(bulb.scale * 0.12, 1.2, 4);
        ctx.beginPath();
        ctx.moveTo(postTop.x, postTop.y);
        ctx.lineTo(bulb.x, bulb.y);
        ctx.stroke();
        if (theme.lampsLit) {
          const r = Math.max(3, 0.55 * bulb.scale);
          const lg = ctx.createRadialGradient(bulb.x, bulb.y, r * 0.1, bulb.x, bulb.y, r * 3.8);
          lg.addColorStop(0, 'rgba(255,244,170,0.95)');
          lg.addColorStop(1, 'rgba(255,210,100,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(bulb.x, bulb.y, r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (p.kind === 'building') {
      const palettes = [
        { front: '#3a4a70', top: '#536796', side: '#26324f' },
        { front: '#4a3d6f', top: '#68559c', side: '#31264d' },
        { front: '#2c5364', top: '#3c7187', side: '#1c3844' },
      ];
      drawBox3D(p.x, 0, p.z, p.w, p.h, p.d, palettes[p.tint % 3], cam, 'rgba(255,255,255,0.06)');
    } else if (p.kind === 'arch') {
      // Highway overhead gantry frame
      drawBox3D(-ROAD_HALF - 0.8, 0, p.z, 0.45, p.h, 0.45, { front: '#94a3b8', top: '#cbd5e1', side: '#64748b' }, cam, null);
      drawBox3D(ROAD_HALF + 0.8, 0, p.z, 0.45, p.h, 0.45, { front: '#94a3b8', top: '#cbd5e1', side: '#64748b' }, cam, null);
      drawBox3D(0, p.h - 0.85, p.z, (ROAD_HALF + 1.1) * 2, 0.85, 0.5, { front: '#0ea5e9', top: '#38bdf8', side: '#0369a1' }, cam, 'rgba(255,255,255,0.35)');
    }
  }

  function drawEntity(e, cam) {
    if (e.type === 'coin') {
      const p = project(e.x, e.y, e.z, cam);
      if (!p) return;
      const r = Math.max(3, 0.48 * p.scale);
      const sx = Math.max(0.22, Math.abs(Math.cos(e.spin)));
      // Shadow
      const sh = project(e.x, 0.02, e.z, cam);
      if (sh) {
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.beginPath();
        ctx.ellipse(sh.x, sh.y, r * 0.85, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = '#ff9f00';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * sx, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe14d';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * sx * 0.72, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (e.type === 'powerup') {
      const bobY = e.y + Math.sin(e.bob) * 0.25;
      const p = project(e.x, bobY, e.z, cam);
      if (!p) return;
      const r = Math.max(7, 0.78 * p.scale);
      const colors = { magnet: '#ff3ea5', shield: '#2de2e6', turbo: '#ff7b29', double: '#ffd23f' };
      const icons = { magnet: '🧲', shield: '🛡', turbo: '⚡', double: '2×' };
      ctx.save();
      ctx.fillStyle = colors[e.pType];
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, r * 0.14);
      ctx.stroke();
      ctx.font = `900 ${Math.round(r * 1.05)}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#111';
      ctx.fillText(icons[e.pType], p.x, p.y + 1);
      ctx.restore();
      return;
    }

    if (e.type === 'ramp') {
      const bl = project(e.x - 1.18, 0, e.z - 1.9, cam);
      const br = project(e.x + 1.18, 0, e.z - 1.9, cam);
      const tr = project(e.x + 1.18, 1.35, e.z + 1.9, cam);
      const tl = project(e.x - 1.18, 1.35, e.z + 1.9, cam);
      poly([bl, br, tr, tl], '#06b6d4', '#fff', 2);
      // Glowing chevron stripe
      const cl = project(e.x - 0.85, 0.35, e.z - 0.7, cam);
      const cr = project(e.x + 0.85, 0.35, e.z - 0.7, cam);
      const ctr = project(e.x + 0.85, 0.95, e.z + 0.7, cam);
      const ctl = project(e.x - 0.85, 0.95, e.z + 0.7, cam);
      poly([cl, cr, ctr, ctl], '#ffd23f');
      return;
    }

    if (e.type === 'barrier') {
      // Orange & white jumpable construction barricade!
      drawBox3D(e.x - 0.9, 0, e.z, 0.22, 0.98, 0.28, { front: '#475569', top: '#64748b', side: '#334155' }, cam);
      drawBox3D(e.x + 0.9, 0, e.z, 0.22, 0.98, 0.28, { front: '#475569', top: '#64748b', side: '#334155' }, cam);
      drawBox3D(e.x, 0.42, e.z, 2.25, 0.48, 0.32, { front: '#ff6b2b', top: '#ffd23f', side: '#d9480f' }, cam, '#fff');
      // Center white stripe
      drawBox3D(e.x, 0.44, e.z - 0.17, 0.72, 0.44, 0.05, { front: '#ffffff', top: '#ffffff', side: '#e2e8f0' }, cam, null);
      // Blinking beacon
      const beaconOn = Math.floor(attractTime * 6) % 2 === 0;
      const bPt = project(e.x, 1.05, e.z, cam);
      if (bPt) {
        ctx.fillStyle = beaconOn ? '#ffe066' : '#ff922b';
        ctx.beginPath();
        ctx.arc(bPt.x, bPt.y, Math.max(2.5, 0.18 * bPt.scale), 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (e.type === 'gate') {
      // Overhead clearance bar — DUCK UNDER!
      drawBox3D(e.x - 1.15, 0, e.z, 0.26, 2.7, 0.28, { front: '#ffd23f', top: '#fff2a6', side: '#d49a00' }, cam);
      drawBox3D(e.x + 1.15, 0, e.z, 0.26, 2.7, 0.28, { front: '#ffd23f', top: '#fff2a6', side: '#d49a00' }, cam);
      drawBox3D(e.x, 1.12, e.z, 2.58, 1.38, 0.34, { front: '#ff3b4f', top: '#ff7584', side: '#b81f2f' }, cam, '#fff');
      const labelPt = project(e.x, 1.82, e.z - 0.2, cam);
      if (labelPt && labelPt.scale > 16) {
        ctx.fillStyle = '#fff';
        ctx.font = `900 ${Math.round(clamp(labelPt.scale * 0.42, 10, 26))}px Outfit, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('↓ DUCK ↓', labelPt.x, labelPt.y);
      }
      return;
    }

    // Traffic Vehicles
    drawVehicle(e, cam);
  }

  function drawVehicle(e, cam) {
    // Ground contact shadow
    const s1 = project(e.x - e.w * 0.56, 0.01, e.z - e.d * 0.52, cam);
    const s2 = project(e.x + e.w * 0.56, 0.01, e.z - e.d * 0.52, cam);
    const s3 = project(e.x + e.w * 0.56, 0.01, e.z + e.d * 0.52, cam);
    const s4 = project(e.x - e.w * 0.56, 0.01, e.z + e.d * 0.52, cam);
    poly([s1, s2, s3, s4], 'rgba(0,0,0,0.34)');

    if (e.type === 'car') {
      drawBox3D(e.x, 0.2, e.z, e.w, 0.72, e.d, e.color, cam);
      drawBox3D(e.x, 0.88, e.z + 0.15, e.w * 0.82, 0.62, e.d * 0.52, { front: '#1b2c4a', top: e.color.top, side: '#152238' }, cam);
    } else if (e.type === 'truck') {
      drawBox3D(e.x, 0.28, e.z + 0.5, e.w, e.h - 0.3, e.d * 0.75, e.color, cam);
      drawBox3D(e.x, 0.22, e.z - e.d * 0.32, e.w * 0.9, 1.35, 1.45, e.cab, cam);
      drawBox3D(e.x, 0.95, e.z - e.d * 0.38, e.w * 0.82, 0.58, 0.4, { front: '#1b2c4a', top: e.cab.top, side: '#132036' }, cam, null);
    } else {
      // City Bus
      drawBox3D(e.x, 0.26, e.z, e.w, e.h - 0.26, e.d, e.color, cam);
      drawBox3D(e.x, 1.45, e.z - e.d * 0.5 - 0.02, e.w * 0.88, 0.88, 0.06, { front: '#132036', top: '#132036', side: '#132036' }, cam, null);
    }

    // Bright oncoming headlights so lanes read instantaneously!
    for (const side of [-1, 1]) {
      const hl = project(e.x + side * e.w * 0.34, 0.56, e.z - e.d * 0.51, cam);
      if (hl) {
        const r = Math.max(2.2, 0.19 * hl.scale);
        ctx.fillStyle = '#fff5bd';
        ctx.beginPath();
        ctx.arc(hl.x, hl.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPlayer(cam) {
    const car = currentCar();
    const isDucking = player.duckTimer > 0;
    const bodyH = isDucking ? 0.44 : 0.66;
    const cabinH = isDucking ? 0.26 : 0.56;
    const w = isDucking ? 2.18 : 1.94;
    const d = 3.55;

    // Ground contact shadow (shrinks & fades as car jumps higher!)
    const shScale = clamp(1 - player.y * 0.11, 0.42, 1);
    const s1 = project(player.x - w * 0.56 * shScale, 0.02, -d * 0.52 * shScale, cam);
    const s2 = project(player.x + w * 0.56 * shScale, 0.02, -d * 0.52 * shScale, cam);
    const s3 = project(player.x + w * 0.56 * shScale, 0.02, d * 0.52 * shScale, cam);
    const s4 = project(player.x - w * 0.56 * shScale, 0.02, d * 0.52 * shScale, cam);
    poly([s1, s2, s3, s4], `rgba(0,0,0,${(0.4 * shScale).toFixed(2)})`);

    // Blink briefly after shield save
    if (player.invulnTimer > 0 && Math.floor(attractTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    const baseCenter = project(player.x, player.y + 0.6, 0, cam);
    ctx.save();
    if (baseCenter) {
      ctx.translate(baseCenter.x, baseCenter.y);
      ctx.rotate(player.tilt * 0.35);
      ctx.translate(-baseCenter.x, -baseCenter.y);
    }

    // Wheels
    for (const sx of [-1, 1]) {
      for (const sz of [-1.05, 1.05]) {
        drawBox3D(player.x + sx * (w * 0.48), player.y, sz, 0.3, 0.46, 0.62, { front: '#111827', top: '#1f2937', side: '#030712' }, cam, null);
      }
    }

    // Main Chassis
    drawBox3D(player.x, player.y + 0.22, 0, w, bodyH, d, { front: car.body, top: car.top, side: car.side }, cam, 'rgba(255,255,255,0.28)');

    // Center Racing Stripe
    drawBox3D(player.x, player.y + 0.24 + bodyH, 0.05, 0.42, 0.03, d * 0.94, { front: car.stripe, top: car.stripe, side: car.stripe }, cam, null);

    // Cabin / Roof
    drawBox3D(
      player.x,
      player.y + 0.2 + bodyH,
      -0.12,
      w * 0.8,
      cabinH,
      d * 0.52,
      { front: car.glass, top: car.top, side: car.glass },
      cam,
      'rgba(255,255,255,0.24)'
    );

    // Rear spoiler wing
    if (!isDucking) {
      drawBox3D(player.x, player.y + 0.28 + bodyH + (car.wing ? 0.38 : 0.16), -d * 0.46, w * 0.94, 0.1, 0.36, { front: car.stripe, top: car.top, side: car.side }, cam, null);
    }

    // Police Interceptor flashing roof lightbar
    if (car.siren) {
      const flash = Math.floor(attractTime * 10) % 2 === 0;
      drawBox3D(player.x - 0.28, player.y + 0.22 + bodyH + cabinH, -0.12, 0.48, 0.16, 0.28, { front: flash ? '#ff2a4d' : '#7f1d1d', top: '#ff526f', side: '#ff2a4d' }, cam, null);
      drawBox3D(player.x + 0.28, player.y + 0.22 + bodyH + cabinH, -0.12, 0.48, 0.16, 0.28, { front: flash ? '#1e3a8a' : '#38bdf8', top: '#7dd3fc', side: '#38bdf8' }, cam, null);
    }

    // Glowing twin taillights
    for (const sx of [-1, 1]) {
      const tl = project(player.x + sx * w * 0.33, player.y + 0.52, -d * 0.51, cam);
      if (tl) {
        const r = Math.max(3, 0.2 * tl.scale);
        ctx.fillStyle = isDucking ? '#ff1f3d' : '#ff4d5a';
        ctx.beginPath();
        ctx.arc(tl.x, tl.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd6dc';
        ctx.beginPath();
        ctx.arc(tl.x, tl.y, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Turbo Exhaust Boost Flame
    if (power.turbo > 0 || (state === 'playing' && speed > 62)) {
      const flLen = power.turbo > 0 ? 1.0 : 0.45;
      for (const sx of [-0.42, 0.42]) {
        const p1 = project(player.x + sx, player.y + 0.32, -d * 0.52, cam);
        const p2 = project(player.x + sx, player.y + 0.34, -d * 0.52 - flLen - Math.random() * 0.4, cam);
        if (p1 && p2) {
          ctx.strokeStyle = power.turbo > 0 ? '#ffd23f' : '#38bdf8';
          ctx.lineWidth = Math.max(4, p1.scale * 0.22);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;

    // Active Energy Shield Bubble
    if (power.shield > 0 && baseCenter) {
      const r = Math.max(24, 1.58 * baseCenter.scale);
      ctx.save();
      ctx.strokeStyle = '#2de2e6';
      ctx.lineWidth = 4;
      ctx.fillStyle = 'rgba(45, 226, 230, 0.16)';
      ctx.beginPath();
      ctx.arc(baseCenter.x, baseCenter.y - r * 0.08, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---------------- Garage, Leaderboard & Owner Panel UI ----------------
  function renderGarage() {
    elGarageCoins.textContent = profile.bankCoins.toLocaleString();
    elGarageGrid.innerHTML = '';
    for (const car of CARS) {
      const owned = profile.unlockedCars.includes(car.id);
      const selected = profile.selectedCar === car.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `car-card${selected ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="car-swatch" style="background:linear-gradient(180deg, ${car.top}, ${car.body})"></div>
        <div class="car-name">${car.icon} ${car.name}</div>
        <div class="car-status${owned ? ' ready' : ''}">${
          selected ? '✓ Equipped' : owned ? 'Select' : `🪙 ${car.cost}`
        }</div>
      `;
      card.addEventListener('click', () => {
        if (owned) {
          profile.selectedCar = car.id;
          Sound.uiClick();
        } else if (profile.bankCoins >= car.cost) {
          profile.bankCoins -= car.cost;
          profile.unlockedCars.push(car.id);
          profile.selectedCar = car.id;
          Sound.powerUp();
        } else {
          Sound.duck();
          return;
        }
        saveProfile();
        updateStartCard();
        renderGarage();
      });
      elGarageGrid.appendChild(card);
    }
  }

  async function renderLeaderboard() {
    elLbSubtitle.textContent = Online.firebaseReady ? 'Global Online Leaderboard' : 'Local Preview Leaderboard';
    elLbList.innerHTML = '<li class="lb-item" style="grid-template-columns:1fr;text-align:center;color:var(--muted);">Loading...</li>';
    const items = await Online.fetchLeaderboard(25);
    if (!items.length) {
      elLbList.innerHTML = '<li class="lb-item" style="grid-template-columns:1fr;text-align:center;color:var(--muted);">No scores yet — be the first!</li>';
      return;
    }
    elLbList.innerHTML = '';
    items.forEach((it, idx) => {
      const car = CARS.find((c) => c.id === it.carId) || CARS[0];
      const li = document.createElement('li');
      li.className = `lb-item ${idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : ''}`;
      const rankStr = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      li.innerHTML = `
        <span class="lb-rank">${rankStr}</span>
        <span>${car.icon} ${escapeHtml(it.name || 'Speedster')}</span>
        <span class="lb-score">${Number(it.score || 0).toLocaleString()}</span>
        ${Online.isOwnerUnlocked ? `<button class="lb-del" data-id="${escapeHtml(it.id)}">Del</button>` : '<span></span>'}
      `;
      const delBtn = li.querySelector('.lb-del');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          const res = await Online.deleteScore(it.id);
          if (res.ok) renderLeaderboard();
        });
      }
      elLbList.appendChild(li);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function syncOwnerForm() {
    elCtrlMaint.checked = Boolean(liveSettings.maintenance);
    elCtrl2xCoins.checked = Boolean(liveSettings.doubleCoins);
    elCtrl2xScore.checked = Boolean(liveSettings.doubleScore);
    elCtrlTheme.value = liveSettings.theme || 'auto';
    elCtrlSpeed.value = Number(liveSettings.baseSpeedMultiplier || 1).toFixed(2);
    elCtrlSpeedVal.textContent = `${Number(elCtrlSpeed.value).toFixed(2)}×`;
    elCtrlDensity.value = Number(liveSettings.obstacleDensity || 1).toFixed(2);
    elCtrlDensityVal.textContent = `${Number(elCtrlDensity.value).toFixed(2)}×`;
    elCtrlAnnouncement.value = liveSettings.announcement || '';
    elCtrlMaintMsg.value = liveSettings.maintenanceMessage || '';
  }

  function openOwnerPanel() {
    if (state === 'playing') pauseGame();
    elOwnerAuthMsg.textContent = '';
    elOwnerSaveMsg.textContent = '';
    elOwnerUidBox.classList.add('hidden');

    if (Online.isOwnerUnlocked) {
      elOwnerBadge.textContent = Online.firebaseReady ? 'Verified Owner' : 'Local Owner';
      elOwnerAuthView.classList.add('hidden');
      elOwnerControlsView.classList.remove('hidden');
      elOwnerLiveStatus.textContent = Online.firebaseReady
        ? 'Connected to Cloud Firestore — only your verified Google account can publish changes.'
        : 'Local Preview Mode — connect Firebase in firebase-config.js to lock online control to your Google account.';
      syncOwnerForm();
    } else {
      elOwnerBadge.textContent = 'Locked';
      elOwnerControlsView.classList.add('hidden');
      elOwnerAuthView.classList.remove('hidden');
      if (Online.firebaseReady) {
        elOwnerLocalAuth.classList.add('hidden');
        elOwnerFirebaseAuth.classList.remove('hidden');
        elOwnerAuthNote.textContent =
          'Real server-enforced protection: only the owner Google account UID listed in firestore.rules can unlock these controls.';
      } else {
        elOwnerFirebaseAuth.classList.add('hidden');
        elOwnerLocalAuth.classList.remove('hidden');
        elOwnerPassLabel.textContent = Online.hasLocalPasscode()
          ? 'Enter Your Local Owner Passcode'
          : 'Create Your Local Owner Passcode (First Time)';
        elOwnerAuthNote.textContent =
          'Local Preview Mode: settings save on this device. When deployed with Firebase, this upgrades to real Google Sign-In enforced by Google servers.';
        elOwnerPass.value = '';
      }
    }
    ovOwner.classList.remove('hidden');
  }

  // ---------------- Button Listeners ----------------
  document.getElementById('btn-play').addEventListener('click', startGame);
  document.getElementById('btn-retry').addEventListener('click', startGame);
  document.getElementById('btn-resume').addEventListener('click', resumeGame);
  document.getElementById('btn-restart-pause').addEventListener('click', startGame);
  document.getElementById('btn-home-pause').addEventListener('click', goHome);
  document.getElementById('btn-go-home').addEventListener('click', goHome);
  elBtnPause.addEventListener('click', () => (state === 'paused' ? resumeGame() : pauseGame()));
  elBtnMute.addEventListener('click', () => {
    const muted = Sound.toggleMute();
    elBtnMute.textContent = muted ? '🔇' : '🔊';
    if (!muted && state === 'playing') {
      Sound.startEngine();
      Sound.startMusic();
    }
  });

  document.getElementById('btn-garage').addEventListener('click', () => {
    Sound.uiClick();
    renderGarage();
    ovStart.classList.add('hidden');
    ovGarage.classList.remove('hidden');
  });
  document.getElementById('btn-garage-close').addEventListener('click', () => {
    Sound.uiClick();
    ovGarage.classList.add('hidden');
    ovStart.classList.remove('hidden');
  });

  const openLb = () => {
    Sound.uiClick();
    renderLeaderboard();
    ovLeaderboard.classList.remove('hidden');
  };
  document.getElementById('btn-leaderboard').addEventListener('click', openLb);
  document.getElementById('btn-go-lb').addEventListener('click', openLb);
  document.getElementById('btn-lb-refresh').addEventListener('click', renderLeaderboard);
  document.getElementById('btn-lb-close').addEventListener('click', () => {
    Sound.uiClick();
    ovLeaderboard.classList.add('hidden');
  });

  elScoreForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (scoreSubmitted) return;
    const nm = elPlayerName.value.trim() || 'Speedster';
    profile.name = nm;
    saveProfile();
    elBtnSubmitScore.disabled = true;
    elBtnSubmitScore.textContent = '...';
    const res = await Online.submitScore({
      name: nm,
      score: Math.round(score),
      distance: Math.round(distance),
      coins: runCoins,
      carId: profile.selectedCar,
    });
    if (res.ok) {
      scoreSubmitted = true;
      elBtnSubmitScore.textContent = 'Saved ✓';
      elSubmitMsg.className = 'owner-msg';
      elSubmitMsg.textContent = res.message;
    } else {
      elBtnSubmitScore.disabled = false;
      elBtnSubmitScore.textContent = 'Save';
      elSubmitMsg.className = 'owner-msg err';
      elSubmitMsg.textContent = res.message;
    }
  });

  // Owner Panel listeners
  elBtnOwnerOpen.addEventListener('click', openOwnerPanel);
  document.getElementById('btn-maint-owner').addEventListener('click', openOwnerPanel);
  document.getElementById('btn-owner-close').addEventListener('click', () => {
    ovOwner.classList.add('hidden');
  });

  elCtrlSpeed.addEventListener('input', () => {
    elCtrlSpeedVal.textContent = `${Number(elCtrlSpeed.value).toFixed(2)}×`;
  });
  elCtrlDensity.addEventListener('input', () => {
    elCtrlDensityVal.textContent = `${Number(elCtrlDensity.value).toFixed(2)}×`;
  });

  document.getElementById('btn-owner-local-login').addEventListener('click', async () => {
    const res = await Online.unlockLocal(elOwnerPass.value);
    if (!res.ok) {
      elOwnerAuthMsg.textContent = res.message;
      return;
    }
    openOwnerPanel();
  });

  document.getElementById('btn-owner-google-login').addEventListener('click', async () => {
    elOwnerAuthMsg.textContent = '';
    const res = await Online.signInOwnerGoogle();
    if (res.needsUidSetup) {
      elOwnerUidBox.innerHTML = `${escapeHtml(res.message)}<span class="uid-chip">${escapeHtml(res.uid)}</span>`;
      elOwnerUidBox.classList.remove('hidden');
      return;
    }
    if (!res.ok) {
      elOwnerAuthMsg.textContent = res.message;
      return;
    }
    openOwnerPanel();
  });

  document.getElementById('btn-owner-save').addEventListener('click', async () => {
    elOwnerSaveMsg.className = 'owner-msg';
    elOwnerSaveMsg.textContent = 'Publishing...';
    const res = await Online.saveSettings({
      maintenance: elCtrlMaint.checked,
      doubleCoins: elCtrl2xCoins.checked,
      doubleScore: elCtrl2xScore.checked,
      theme: elCtrlTheme.value,
      baseSpeedMultiplier: Number(elCtrlSpeed.value),
      obstacleDensity: Number(elCtrlDensity.value),
      announcement: elCtrlAnnouncement.value.trim(),
      maintenanceMessage: elCtrlMaintMsg.value.trim(),
    });
    elOwnerSaveMsg.className = res.ok ? 'owner-msg' : 'owner-msg err';
    elOwnerSaveMsg.textContent = res.message;
  });

  document.getElementById('btn-owner-signout').addEventListener('click', async () => {
    await Online.lockOwner();
    openOwnerPanel();
  });

  document.getElementById('btn-owner-manage-lb').addEventListener('click', () => {
    ovOwner.classList.add('hidden');
    openLb();
  });

  document.getElementById('btn-owner-clear-lb').addEventListener('click', async () => {
    if (!confirm('Wipe all leaderboard scores?')) return;
    const res = await Online.clearLeaderboard();
    elOwnerSaveMsg.className = res.ok ? 'owner-msg' : 'owner-msg err';
    elOwnerSaveMsg.textContent = res.ok ? 'Leaderboard cleared.' : res.message;
  });

  // ---------------- Main Loop ----------------
  let lastTs = performance.now();
  function frame(ts) {
    const dt = clamp((ts - lastTs) / 1000, 0.001, 0.05);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  // ---------------- Boot ----------------
  initProps();
  updateStartCard();
  Online.onSettingsChange(applyLiveSettings);
  Online.init().then(({ mode }) => {
    if (mode === 'firebase') {
      elModePill.className = 'online-pill';
      elModePill.innerHTML = '<span class="dot"></span><span>Free Online · Live Global Game</span>';
    } else {
      elModePill.className = 'online-pill local';
      elModePill.innerHTML = '<span class="dot"></span><span>Free to Play · Ready to Publish Online</span>';
    }
    if (new URLSearchParams(window.location.search).get('owner') === '1') {
      openOwnerPanel();
    }
  });
  requestAnimationFrame(frame);
})();
