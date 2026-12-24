// Generates 6 HD (1280x720) gameplay & season screenshots + 45.0s (1350 frame) gameplay trailer (.webm)
// AND a 45.0s cozy synthesized music-box soundtrack (.wav) inside itch-kit/.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const FFMPEG = 'C:\\Users\\rafih\\AppData\\Local\\ms-playwright\\ffmpeg-1013\\ffmpeg-win64.exe';
const OUT = path.join(process.cwd(), 'itch-kit');
fs.mkdirSync(OUT, { recursive: true });

function seedShowcaseCity() {
  seasonDateOverride = '2026-07-15T12:00:00';
  state.tutorial = 'done';
  state.named = true;
  state.mayor = 'Rafi';
  state.name = 'Kota Senja';
  state.avatar = 'male';
  state.xp = 560; // Lv 6 -> Hall Tier 3
  state.pop = 312;
  state.money = 12850;
  state.minute = 660; // bright sunny daytime
  state.claimed = ['natal-2026'];
  state.christmasTree = { '2026': true };
  state.cells = {
    // Horizontal main avenue
    '-4,0': { x: -4, y: 0, t: 'road', l: 1, paid: 50 },
    '-3,0': { x: -3, y: 0, t: 'road', l: 1, paid: 50 },
    '-2,0': { x: -2, y: 0, t: 'road', l: 1, paid: 50 },
    '-1,0': { x: -1, y: 0, t: 'road', l: 1, paid: 50 },
    '0,0': { x: 0, y: 0, t: 'road', l: 1, paid: 50 },
    '1,0': { x: 1, y: 0, t: 'road', l: 1, paid: 50 },
    '2,0': { x: 2, y: 0, t: 'road', l: 1, paid: 50 },
    '3,0': { x: 3, y: 0, t: 'road', l: 1, paid: 50 },
    '4,0': { x: 4, y: 0, t: 'road', l: 1, paid: 50 },
    '5,0': { x: 5, y: 0, t: 'road', l: 1, paid: 50 },
    '6,0': { x: 6, y: 0, t: 'road', l: 1, paid: 50 },
    // Cross street south
    '0,1': { x: 0, y: 1, t: 'road', l: 1, paid: 50 },
    '0,2': { x: 0, y: 2, t: 'road', l: 1, paid: 50 },
    '0,3': { x: 0, y: 3, t: 'road', l: 1, paid: 50 },
    '-1,3': { x: -1, y: 3, t: 'road', l: 1, paid: 50 },
    '1,3': { x: 1, y: 3, t: 'road', l: 1, paid: 50 },
    '2,3': { x: 2, y: 3, t: 'road', l: 1, paid: 50 },
    '3,3': { x: 3, y: 3, t: 'road', l: 1, paid: 50 },
    // North of main avenue
    '-3,-2': { x: -3, y: -2, t: 'hall', l: 1, w: 2, paid: 0 },
    '-1,-1': { x: -1, y: -1, t: 'xmas_tree', l: 1, year: 2026, paid: 0 },
    '0,-1': { x: 0, y: -1, t: 'power', l: 2, paid: 1600 },
    '1,-1': { x: 1, y: -1, t: 'water', l: 2, paid: 1500 },
    '2,-2': { x: 2, y: -2, t: 'clinic', l: 1, w: 2, paid: 1100 },
    '4,-2': { x: 4, y: -2, t: 'school', l: 1, w: 2, paid: 1250 },
    // Landmark Bundaran HI 3x3 south-west
    '-4,1': { x: -4, y: 1, t: 'bundaran_hi', l: 1, w: 3, paid: 4500 },
    // South-east cozy district
    '1,1': { x: 1, y: 1, t: 'shop', l: 2, paid: 840 },
    '2,1': { x: 2, y: 1, t: 'cafe', l: 2, paid: 1100 },
    '3,1': { x: 3, y: 1, t: 'home', l: 2, paid: 612 },
    '4,1': { x: 4, y: 1, t: 'home', l: 2, paid: 612 },
    '5,1': { x: 5, y: 1, t: 'park', l: 1, paid: 250 },
    // Second block
    '1,2': { x: 1, y: 2, t: 'fountain', l: 1, paid: 450 },
    '2,2': { x: 2, y: 2, t: 'home', l: 2, paid: 612 },
    '3,2': { x: 3, y: 2, t: 'home', l: 1, paid: 350 },
    '4,2': { x: 4, y: 2, t: 'park', l: 1, paid: 250 },
    // Across south street
    '-1,4': { x: -1, y: 4, t: 'love', l: 1, paid: 800 },
    '0,4': { x: 0, y: 4, t: 'flat', l: 1, w: 2, paid: 1200 },
    '2,4': { x: 2, y: 4, t: 'office', l: 1, w: 2, paid: 1500 },
  };
  paused = true;
  closeDialog();
  choose(null);
  changed();
  [camera.x, camera.y] = coords(0.8, 0.7);
  camera.zoom = 0.92;
  fit();
  hud();
  render();
}

function generateTrailerWav(outPath, durationSec = 45) {
  const sr = 22050;
  const totalSamples = Math.floor(sr * durationSec);
  const data = new Int16Array(totalSamples);
  const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

  // Cozy 4-bar chord loop + bright music-box melody evolving into festive finale
  const melody = [
    69, 0, 72, 74, 76, 0, 74, 72, 72, 0, 69, 67, 65, 0, 0, 0,
    67, 0, 69, 72, 74, 0, 72, 69, 67, 0, 64, 65, 67, 0, 0, 0,
    74, 0, 77, 76, 74, 0, 72, 69, 72, 0, 74, 76, 77, 0, 0, 0,
    76, 0, 74, 72, 69, 0, 72, 74, 72, 0, 69, 67, 65, 0, 0, 0
  ];
  const chords = [
    [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]
  ];
  const stepDur = 0.25;
  const totalSteps = Math.floor(durationSec / stepDur);

  const addTone = (startSec, durSec, freq, amp, shape = 'sine') => {
    const s0 = Math.max(0, Math.floor(startSec * sr));
    const len = Math.floor(durSec * sr);
    for (let i = 0; i < len && s0 + i < totalSamples; i++) {
      const t = i / sr;
      const env = Math.min(1, t / 0.015) * Math.exp(-3.4 * t / durSec);
      const ph = 2 * Math.PI * freq * t;
      const v = shape === 'tri' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph);
      const sample = data[s0 + i] + Math.round(v * env * amp * 32767);
      data[s0 + i] = Math.max(-32767, Math.min(32767, sample));
    }
  };

  for (let st = 0; st < totalSteps; st++) {
    const t0 = st * stepDur;
    const isFinale = t0 >= 40;
    const shift = t0 >= 35 ? 2 : 0; // lift key up for joyful snow/new-year climax!
    const m = melody[st % melody.length];
    if (m) {
      const f = midiHz(m + shift);
      addTone(t0, stepDur * 1.9, f, isFinale ? 0.19 : 0.14, 'tri');
      addTone(t0, stepDur * 1.4, f * 2, 0.045, 'sine');
    }
    if (st % 8 === 0) {
      const ch = chords[Math.floor(st / 8) % chords.length];
      for (const n of ch) addTone(t0, stepDur * 7.2, midiHz(n + shift), 0.04, 'sine');
      addTone(t0, stepDur * 3.5, midiHz(ch[0] - 12 + shift), 0.09, 'sine');
    }
    // Gentle sparkle chimes on scene transitions (every 5s)
    if (st % 20 === 0 && st > 0) {
      [79, 84, 88].forEach((n, idx) => addTone(t0 + idx * 0.06, 0.45, midiHz(n), 0.06, 'sine'));
    }
  }
  // Fade out last 2s smoothly
  const fadeSamples = sr * 2;
  for (let i = 0; i < fadeSamples; i++) {
    const idx = totalSamples - fadeSamples + i;
    data[idx] = Math.round(data[idx] * (1 - i / fadeSamples));
  }

  // Write RIFF WAV header
  const byteSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + byteSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + byteSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(byteSize, 40);
  for (let i = 0; i < totalSamples; i++) buf.writeInt16LE(data[i], 44 + i * 2);
  fs.writeFileSync(outPath, buf);
}

async function waitReady(page) {
  await page.waitForSelector('#clock strong', { timeout: 5000 });
  await page.waitForFunction(() => ![...document.body.children].some(e => e.tagName === 'DIV' && !e.id && e.style.zIndex === '99999'), null, { timeout: 6500 });
  await page.waitForTimeout(160);
}

async function injectOverlay(page) {
  await page.evaluate(() => {
    if (document.getElementById('__trOverlay')) return;
    const cv = document.createElement('canvas');
    cv.id = '__trOverlay';
    cv.width = 1280; cv.height = 720;
    cv.style.cssText = 'position:fixed;inset:0;width:1280px;height:720px;pointer-events:none;z-index:99990;';
    document.body.appendChild(cv);
  });
}

async function drawSceneOverlay(page, { title = '', sub = '', season = '', t = 0, sceneT = 0, endCard = false }) {
  await page.evaluate(({ title, sub, season, t, sceneT, endCard }) => {
    const cv = document.getElementById('__trOverlay');
    const c = cv.getContext('2d');
    const W = 1280, H = 720;
    c.clearRect(0, 0, W, H);

    // Upcoming season visual previews (Sakura / Hujan / Kemarau)
    if (season === 'sakura') {
      c.fillStyle = 'rgba(255, 198, 224, 0.16)';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 42; i++) {
        const px = ((i * 197 + t * (48 + (i % 5) * 14) + Math.sin(t * 2 + i) * 38) % (W + 80)) - 40;
        const py = ((i * 131 + t * (62 + (i % 4) * 16)) % (H + 60)) - 30;
        c.save(); c.translate(px, py); c.rotate(t * 1.4 + i);
        c.fillStyle = i % 3 === 0 ? '#ffd6e8' : '#ff99c2';
        c.fillRect(-5, -3, 10, 6);
        c.fillStyle = '#fff5fa'; c.fillRect(-3, -2, 4, 2);
        c.restore();
      }
    } else if (season === 'hujan') {
      c.fillStyle = 'rgba(24, 58, 92, 0.28)';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(186, 232, 255, 0.58)';
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 95; i++) {
        const rx = ((i * 173 - t * 220) % (W + 120) + (W + 120)) % (W + 120) - 60;
        const ry = ((i * 97 + t * 680) % (H + 80)) - 40;
        c.moveTo(rx, ry); c.lineTo(rx - 10, ry + 26);
      }
      c.stroke();
      // Subtle puddle ripple rings
      for (let i = 0; i < 8; i++) {
        const phase = (t * 1.8 + i * 0.37) % 1;
        const px = 180 + (i * 137) % 920;
        const py = 260 + (i * 89) % 340;
        c.strokeStyle = 'rgba(210, 244, 255, ' + (1 - phase) * 0.55 + ')';
        c.lineWidth = 2;
        c.beginPath(); c.ellipse(px, py, 6 + phase * 22, 3 + phase * 10, 0, 0, Math.PI * 2); c.stroke();
      }
    } else if (season === 'kemarau') {
      const grad = c.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(255, 168, 72, 0.26)');
      grad.addColorStop(1, 'rgba(255, 112, 48, 0.14)');
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);
      // Warm drifting fireflies / dust motes
      for (let i = 0; i < 24; i++) {
        const fx = (i * 163 + Math.sin(t * 0.9 + i) * 60) % W;
        const fy = 120 + (i * 97 + Math.cos(t * 1.1 + i) * 35) % (H - 220);
        const glow = 0.45 + 0.55 * Math.sin(t * 4 + i * 1.7);
        c.fillStyle = 'rgba(255, 242, 150, ' + glow + ')';
        c.fillRect(fx, fy, 4, 4);
      }
      // Cute floating pixel kite
      const kx = 280 + Math.sin(t * 0.8) * 55;
      const ky = 175 + Math.cos(t * 1.3) * 18;
      c.strokeStyle = 'rgba(255,245,214,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(kx, ky + 18); c.quadraticCurveTo(kx - 22, ky + 75, kx - 58, ky + 125); c.stroke();
      c.fillStyle = '#ff6b57'; c.beginPath(); c.moveTo(kx, ky - 22); c.lineTo(kx + 18, ky); c.lineTo(kx, ky + 22); c.lineTo(kx - 18, ky); c.closePath(); c.fill();
      c.strokeStyle = '#382535'; c.lineWidth = 3; c.stroke();
    }

    // Subtle cinematic edge fade on scene transitions
    const fadeIn = Math.min(1, sceneT / 0.35);
    const fadeOut = Math.min(1, (5 - sceneT) / 0.35);
    const alpha = Math.max(0, Math.min(1, Math.min(fadeIn, fadeOut)));

    if (endCard) {
      c.fillStyle = 'rgba(24, 34, 62, ' + (0.48 * Math.min(1, sceneT / 0.6)) + ')';
      c.fillRect(0, 0, W, H);
      c.save();
      c.globalAlpha = Math.min(1, sceneT / 0.45);
      c.textAlign = 'center';
      // Bold crisp title with warm outline
      c.font = '900 84px "Jersey 10", Nunito, sans-serif';
      c.lineWidth = 14; c.strokeStyle = '#2E1B14'; c.lineJoin = 'round';
      c.strokeText('HAPPY PIXEL', W / 2, H / 2 - 20);
      c.fillStyle = '#ffe56b';
      c.fillText('HAPPY PIXEL', W / 2, H / 2 - 20);

      c.font = '900 32px Nunito, sans-serif';
      c.lineWidth = 9; c.strokeStyle = '#2E1B14';
      c.strokeText('MAIN GRATIS DI BROWSER & WINDOWS', W / 2, H / 2 + 38);
      c.fillStyle = '#fff9eb';
      c.fillText('MAIN GRATIS DI BROWSER & WINDOWS', W / 2, H / 2 + 38);

      c.font = '800 24px Nunito, sans-serif';
      c.lineWidth = 7; c.strokeStyle = '#2E1B14';
      c.strokeText('yourkhun.github.io/happy-pixel-public  ·  itch.io', W / 2, H / 2 + 86);
      c.fillStyle = '#7ceeff';
      c.fillText('yourkhun.github.io/happy-pixel-public  ·  itch.io', W / 2, H / 2 + 86);
      c.restore();
      return;
    }

    if (title) {
      c.save();
      c.globalAlpha = alpha;
      c.textAlign = 'center';
      const yBase = H - 102 + (1 - Math.min(1, sceneT / 0.3)) * 18;
      c.font = '900 50px "Jersey 10", Nunito, sans-serif';
      c.lineWidth = 11; c.strokeStyle = '#2E1B14'; c.lineJoin = 'round';
      c.strokeText(title, W / 2, yBase);
      c.fillStyle = '#fff9eb';
      c.fillText(title, W / 2, yBase);
      if (sub) {
        c.font = '900 23px Nunito, sans-serif';
        c.lineWidth = 7; c.strokeStyle = '#2E1B14';
        c.strokeText(sub, W / 2, yBase + 34);
        c.fillStyle = '#ffe56b';
        c.fillText(sub, W / 2, yBase + 34);
      }
      c.restore();
    }
  }, { title, sub, season, t, sceneT, endCard });
}

async function run() {
  const wavPath = path.join(OUT, 'happy-pixel-trailer-bgm.wav');
  generateTrailerWav(wavPath, 45);
  console.log('Generated 45s soundtrack:', wavPath);

  const browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN, headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(pathToFileURL('index.html').href);
    await waitReady(p);

    // Screenshot 6: Cewe / Cowo Intro (capture first while fresh!)
    await p.waitForSelector('#introAvatar', { timeout: 4000 });
    await p.locator('#introAvatar [data-avatar="male"]').click();
    await p.locator('#introMayor').fill('Wali Kota');
    await p.locator('#introCity').fill('Kota Senja');
    await p.waitForTimeout(160);
    await p.screenshot({ path: path.join(OUT, 'screenshot-6-wali-kota.png') });

    // Seed rich showcase city for HD screenshots
    await p.evaluate(seedShowcaseCity);
    await p.waitForTimeout(180);
    await p.screenshot({ path: path.join(OUT, 'screenshot-1-kota-hijau.png') });

    // Screenshot 4: Utility Range (PLTB + road flow pulses)
    await p.evaluate(() => { choose('power'); cursor = [0, -1]; render(); });
    await p.waitForTimeout(160);
    await p.screenshot({ path: path.join(OUT, 'screenshot-4-utilitas-range.png') });

    // Screenshot 2: Snow & Christmas night lights
    await p.evaluate(() => {
      choose(null);
      seasonDateOverride = '2026-12-25T19:00:00';
      state.minute = 1230;
      hud(); render();
    });
    await p.waitForTimeout(180);
    await p.screenshot({ path: path.join(OUT, 'screenshot-2-salju-natal.png') });

    // Screenshot 3: New Year Fireworks (heart + peony + starburst!)
    await p.evaluate(() => {
      seasonDateOverride = '2027-01-01T00:00:00';
      state.minute = 1260;
      fwRockets.length = 0; fwSparks.length = 0; fwNightMix = 0.85;
      startFireworks(22);
      burstFirework(screen.width * 0.28, screen.height * 0.26, FW_PALETTES[1]);
      burstFirework(screen.width * 0.71, screen.height * 0.22, FW_PALETTES[0]);
      burstFirework(screen.width * 0.5, screen.height * 0.18, FW_PALETTES[2]);
      for (let k = 0; k < 6; k++) drawFireworks(0.033);
      hud(); render();
    });
    await p.waitForTimeout(140);
    await p.screenshot({ path: path.join(OUT, 'screenshot-3-tahun-baru.png') });

    // Screenshot 5: Upcoming Sakura Spring concept showcase
    await injectOverlay(p);
    await p.evaluate(() => {
      fwRockets.length = 0; fwSparks.length = 0; fireworksUntil = 0; fwNightMix = 0;
      seasonDateOverride = '2026-04-12T10:00:00';
      state.minute = 600;
      hud(); render();
    });
    await drawSceneOverlay(p, { season: 'sakura', t: 2.3, sceneT: 2.3, title: '', sub: '' });
    await p.screenshot({ path: path.join(OUT, 'screenshot-5-musim-sakura.png') });
    console.log('Saved all 6 HD screenshots to itch-kit/');

    // --- Render 45.0s (1350 frames @ 30fps) gameplay trailer ---
    const webmPath = path.join(OUT, 'happy-pixel-trailer-45s.webm');
    const ff = spawn(FFMPEG, [
      '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', '30', '-i', 'pipe:0',
      '-c:v', 'libvpx-vp9', '-b:v', '2200k', '-pix_fmt', 'yuv420p', '-deadline', 'realtime', '-cpu-used', '4',
      '-an', webmPath
    ], { stdio: ['pipe', 'ignore', 'inherit'] });

    const FPS = 30;
    const TOTAL = 45 * FPS; // 1350 frames
    const cdp = await ctx.newCDPSession(p);

    // Hide HUD noise slightly on cinematic trailer frames? Keep HUD visible on gameplay scenes so players see the real UI!
    for (let f = 0; f < TOTAL; f++) {
      const t = f / FPS;
      const scene = Math.floor(t / 5); // 0..8
      const sceneT = t - scene * 5;

      // Apply scene state only on frame 0 of each scene (fast!)
      if (f % (5 * FPS) === 0) {
        if (scene === 0) {
          await p.evaluate(() => {
            document.getElementById('hud').style.opacity = '1';
            closeDialog(); choose(null);
            seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 660;
            fwRockets.length = 0; fwSparks.length = 0; fireworksUntil = 0; fwNightMix = 0;
            hud();
          });
        } else if (scene === 1) {
          await p.evaluate(() => {
            closeDialog(); choose(null);
            state.named = false; openGuide();
          });
        } else if (scene === 2) {
          await p.evaluate(() => {
            state.named = true; closeDialog(); choose(null);
            seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 660;
            [camera.x, camera.y] = coords(-1.2, 1.2); camera.zoom = 1.05; fit(); hud();
          });
        } else if (scene === 3) {
          await p.evaluate(() => {
            closeDialog(); choose('power'); cursor = [0, -1];
            [camera.x, camera.y] = coords(1.0, 0.2); camera.zoom = 0.96; fit(); hud();
          });
        } else if (scene === 4) {
          await p.evaluate(() => {
            closeDialog(); choose(null);
            seasonDateOverride = '2026-04-12T10:00:00'; state.minute = 600;
            [camera.x, camera.y] = coords(0.8, 0.6); camera.zoom = 0.94; fit(); hud();
          });
        } else if (scene === 5) {
          await p.evaluate(() => {
            seasonDateOverride = '2026-02-15T14:00:00'; state.minute = 840;
            [camera.x, camera.y] = coords(0.5, 0.5); camera.zoom = 0.95; fit(); hud();
          });
        } else if (scene === 6) {
          await p.evaluate(() => {
            seasonDateOverride = '2026-09-10T17:00:00'; state.minute = 1040;
            [camera.x, camera.y] = coords(1.0, 0.8); camera.zoom = 0.92; fit(); hud();
          });
        } else if (scene === 7) {
          await p.evaluate(() => {
            seasonDateOverride = '2026-12-25T19:00:00'; state.minute = 1230;
            [camera.x, camera.y] = coords(0.2, 0.4); camera.zoom = 0.96; fit(); hud();
          });
        } else if (scene === 8) {
          await p.evaluate(() => {
            seasonDateOverride = '2027-01-01T00:00:00'; state.minute = 1260;
            fwRockets.length = 0; fwSparks.length = 0; fwNightMix = 0.85;
            startFireworks(10);
            [camera.x, camera.y] = coords(0.4, 0.5); camera.zoom = 0.9; fit(); hud();
          });
        }
      }

      // Per-frame smooth camera pan / animation
      await p.evaluate(({ scene, sceneT, t }) => {
        time = t * 1.1;
        if (scene === 0) {
          camera.zoom = 0.78 + Math.min(1, sceneT / 5) * 0.16; fit();
          [camera.x, camera.y] = coords(0.2 + sceneT * 0.14, 0.4);
        } else if (scene === 1) {
          // Toggle Cowo <-> Cewe halfway through Scene 1 so viewers see both avatars!
          const want = sceneT >= 2.5 ? 'female' : 'male';
          const wrap = document.getElementById('introAvatar');
          if (wrap && wrap.dataset.value !== want) {
            wrap.dataset.value = want;
            wrap.querySelectorAll('[data-avatar]').forEach(el => el.classList.toggle('active', el.dataset.avatar === want));
          }
        } else if (scene === 2) {
          [camera.x, camera.y] = coords(-1.2 + sceneT * 0.42, 1.2 - sceneT * 0.1);
        } else if (scene === 3) {
          // Switch from PLTB (power) to Menara air (water) halfway!
          const wantTool = sceneT >= 2.5 ? 'water' : 'power';
          if (mode !== wantTool) { choose(wantTool); cursor = wantTool === 'power' ? [0, -1] : [1, -1]; }
        } else if (scene === 4 || scene === 5 || scene === 6 || scene === 7) {
          [camera.x, camera.y] = coords(0.2 + sceneT * 0.18, 0.4 + Math.sin(sceneT) * 0.15);
        } else if (scene === 8) {
          if (Math.round(sceneT * 30) % 28 === 0) {
            burstFirework(screen.width * (0.2 + Math.random() * 0.6), screen.height * (0.16 + Math.random() * 0.2), FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)]);
          }
          drawFireworks(1 / 30);
        }
        render();
      }, { scene, sceneT, t });

      const meta = [
        { title: 'BANGUN KOTA COZY IMPIANMU', sub: 'Game Simulasi Kota Pixel-Art · Indonesia' },
        { title: 'PILIH WALI KOTA: CEWE / COWO', sub: 'Ubah Nama Kota, Karakter & Profil Kapan Saja' },
        { title: 'BANGUNAN 1×1 HINGGA 4×4', sub: 'Kantor Wali Kota · Bundaran HI · Kafe · Sekolah' },
        { title: 'JANGKAUAN LISTRIK & AIR HIDUP', sub: 'Pantau Aliran PLTB & Menara Air di Sepanjang Jalan' },
        { title: 'PREVIEW: MUSIM SEMI · SAKURA', sub: 'Segera Hadir · Bunga Sakura Gugur & Cahaya Hangat', season: 'sakura' },
        { title: 'PREVIEW: MUSIM HUJAN', sub: 'Segera Hadir · Hujan Teduh & Riak Genangan Air', season: 'hujan' },
        { title: 'PREVIEW: MUSIM KEMARAU', sub: 'Segera Hadir · Senja Keemasan & Layang-Layang', season: 'kemarau' },
        { title: 'MUSIM SALJU & EVENT NATAL', sub: 'Salju Lembut · Pohon Natal Berplakat Tahun' },
        { endCard: true }
      ][scene];

      await drawSceneOverlay(p, { ...meta, t, sceneT });

      const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(res => ff.stdin.once('drain', res));
      if ((f + 1) % 150 === 0) console.log(`Rendered trailer frame ${f + 1}/${TOTAL} (${Math.round((f + 1) / FPS)}s)`);
    }

    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', code => code === 0 ? res() : rej(new Error('ffmpeg exit ' + code))));
    console.log('TRAILER DONE:', webmPath, Math.round(fs.statSync(webmPath).size / 1024), 'KiB');
  } finally {
    await browser.close();
  }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
