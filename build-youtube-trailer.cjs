// Records the polished ENGLISH YouTube Launch Trailer (.webm VP9 + Opus stereo audio muxed natively via MediaRecorder)
// Pro-editor seasonal continuity: NO Christmas tree outside Winter/New Year! ZERO floating warning bubbles!
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const OUT = path.join(process.cwd(), 'itch-kit');
fs.mkdirSync(OUT, { recursive: true });
const OUT_FILE = path.join(OUT, 'happy-pixel-launch-trailer-youtube-en.webm');

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_BIN,
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu-vsync']
  });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.error('PAGEERR:', e.message));
    await p.goto(pathToFileURL('index.html').href);
    await p.waitForSelector('#clock strong', { timeout: 6000 });
    await p.waitForFunction(() => ![...document.body.children].some(e => e.tagName === 'DIV' && !e.id && e.style.zIndex === '99999'), null, { timeout: 7000 });
    await p.waitForTimeout(200);

    console.log('Recording 65-second ENGLISH Launch Trailer (VP9 + Opus stereo audio, seasonal continuity fixed)...');

    const result = await p.evaluate(async () => {
      const DURATION = 65; // 13 crisp 5-second chapters
      const W = 1280, H = 720;

      const hud = document.getElementById('hud');
      if (hud) hud.style.visibility = 'hidden';

      const comp = document.createElement('canvas');
      comp.width = W; comp.height = H;
      const g2 = comp.getContext('2d');
      g2.imageSmoothingEnabled = false;

      // Web Audio stereo synthesizer -> MediaStreamDestination
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      if (ac.state === 'suspended') await ac.resume();
      const dest = ac.createMediaStreamDestination();
      const master = ac.createGain();
      master.gain.value = 0.78;
      master.connect(dest);

      const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
      const tone = (freq, start, dur, vol, type = 'triangle', endFreq = null, attack = 0.012) => {
        const o = ac.createOscillator(), a = ac.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, start);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
        a.gain.setValueAtTime(0.0001, start);
        a.gain.linearRampToValueAtTime(vol, start + attack);
        a.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        o.connect(a).connect(master);
        o.start(start); o.stop(start + dur + 0.03);
      };
      const nLen = Math.floor(ac.sampleRate * 0.25);
      const nBuf = ac.createBuffer(1, nLen, ac.sampleRate);
      const nData = nBuf.getChannelData(0);
      for (let i = 0; i < nLen; i++) nData[i] = Math.random() * 2 - 1;
      const noise = (start, dur, vol, freq = 2200, type = 'bandpass') => {
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
        src.buffer = nBuf; f.type = type; f.frequency.setValueAtTime(freq, start);
        a.gain.setValueAtTime(0.0001, start);
        a.gain.linearRampToValueAtTime(vol, start + 0.006);
        a.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        src.connect(f).connect(a).connect(master);
        src.start(start); src.stop(start + dur + 0.02);
      };

      const tStart = ac.currentTime + 0.12;
      const beat = 0.5, eighth = beat / 2;
      const prog = [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 62], [57, 60, 64, 67]];
      const lead = [
        72, 0, 74, 76,  79, 0, 76, 74,  72, 0, 69, 67,  69, 0, 72, 0,
        74, 0, 76, 79,  81, 0, 79, 76,  74, 0, 72, 69,  71, 0, 0, 0,
        76, 0, 79, 81,  83, 0, 81, 79,  76, 0, 74, 72,  74, 0, 76, 0,
        79, 0, 76, 74,  72, 0, 69, 72,  74, 0, 72, 69,  67, 0, 0, 0
      ];
      const totalEighths = Math.floor(DURATION / eighth);
      for (let st = 0; st < totalEighths; st++) {
        const at = tStart + st * eighth;
        const sec = st * eighth;
        const intro = sec < 5;
        const snow = sec >= 50 && sec < 55;
        const finale = sec >= 55;
        const ch = prog[Math.floor(st / 8) % prog.length];
        const lift = finale ? 2 : 0;

        if (!intro && sec < 62) {
          if (st % 4 === 0) tone(135, at, 0.14, finale ? 0.22 : 0.16, 'sine', 42, 0.004);
          if (st % 4 === 2 && sec >= 10) noise(at, 0.075, 0.06, 1700, 'highpass');
          if (st % 2 === 1 && sec >= 15) noise(at, 0.032, 0.025, 6500, 'highpass');
        }
        if (st % 8 === 0) {
          ch.forEach((n, idx) => tone(midiHz(n + lift), at + idx * 0.012, beat * 3.8, intro ? 0.045 : 0.055, 'sine', null, 0.06));
          tone(midiHz(ch[0] - 12 + lift), at, beat * 1.8, intro ? 0.08 : 0.14, 'sine');
        }
        if (st % 8 === 4 && !intro) tone(midiHz(ch[0] - 12 + lift), at, beat * 1.6, 0.12, 'sine');

        const m = lead[st % lead.length];
        if (m && sec < 63) {
          const f = midiHz(m + lift);
          if (snow) {
            tone(f, at, eighth * 2.4, 0.16, 'sine', null, 0.008);
            tone(f * 2, at, eighth * 1.4, 0.05, 'triangle', null, 0.006);
          } else {
            tone(f, at, eighth * 1.9, intro ? 0.09 : (finale ? 0.17 : 0.13), 'triangle', null, 0.01);
            tone(f, at, eighth * 1.3, 0.05, 'sine', null, 0.008);
          }
        }
        if (st % 20 === 0 && st > 0 && sec < 61) {
          [72, 76, 79, 84].forEach((n, i) => tone(midiHz(n + lift), at + i * 0.045, 0.35, 0.055, 'sine', null, 0.006));
        }
      }
      for (let i = 0; i < 10; i++) {
        const at = tStart + 5.2 + i * 0.42;
        tone(220 + i * 28, at, 0.09, 0.09, 'sine', 95, 0.004);
        tone(523 + i * 45, at + 0.02, 0.14, 0.05, 'triangle', null, 0.005);
      }
      for (let i = 0; i < 8; i++) {
        const at = tStart + 55.2 + i * 0.72;
        tone(160, at, 0.12, 0.14, 'sine', 62, 0.005);
        noise(at, 0.18, 0.09, 2100, 'bandpass');
        tone(1319 + i * 80, at + 0.04, 0.18, 0.04, 'sine', null, 0.004);
      }
      [55, 59, 62, 67, 74, 79].forEach((n, i) => tone(midiHz(n), tStart + 60.0 + i * 0.04, 3.8, 0.08, i < 3 ? 'triangle' : 'sine', null, 0.02));
      master.gain.setValueAtTime(0.78, tStart + 62.5);
      master.gain.exponentialRampToValueAtTime(0.001, tStart + 65.0);

      const vStream = comp.captureStream(30);
      const mixed = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';
      const rec = new MediaRecorder(mixed, { mimeType: mime, videoBitsPerSecond: 3200000, audioBitsPerSecond: 128000 });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      const stopped = new Promise(res => { rec.onstop = res; });

      // Connected city layout — EVERY building touches a road so ZERO `!` warning bubbles appear!
      // NO Christmas tree in normal/spring/rainy/dry! Replaced with a cherry blossom Park!
      const baseCells = {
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
        // Connected cross avenue south (reaches love, flat, office, fountain!)
        '0,1': { x: 0, y: 1, t: 'road', l: 1, paid: 50 },
        '0,2': { x: 0, y: 2, t: 'road', l: 1, paid: 50 },
        '0,3': { x: 0, y: 3, t: 'road', l: 1, paid: 50 },
        '-1,3': { x: -1, y: 3, t: 'road', l: 1, paid: 50 },
        '1,3': { x: 1, y: 3, t: 'road', l: 1, paid: 50 },
        '2,3': { x: 2, y: 3, t: 'road', l: 1, paid: 50 },
        '3,3': { x: 3, y: 3, t: 'road', l: 1, paid: 50 },
        // North side
        '-3,-2': { x: -3, y: -2, t: 'hall', l: 1, w: 2, paid: 0 },
        '-1,-1': { x: -1, y: -1, t: 'park', l: 1, paid: 250 }, // <- Park in non-winter seasons!
        '0,-1': { x: 0, y: -1, t: 'power', l: 2, paid: 1600 },
        '1,-1': { x: 1, y: -1, t: 'water', l: 2, paid: 1500 },
        '2,-2': { x: 2, y: -2, t: 'clinic', l: 1, w: 2, paid: 1100 },
        '4,-2': { x: 4, y: -2, t: 'school', l: 1, w: 2, paid: 1250 },
        // Landmark
        '-4,1': { x: -4, y: 1, t: 'bundaran_hi', l: 1, w: 3, paid: 4500 },
        // South-east block (all connected to road y=0 or x=0 or y=3!)
        '1,1': { x: 1, y: 1, t: 'shop', l: 2, paid: 840 },
        '2,1': { x: 2, y: 1, t: 'cafe', l: 2, paid: 1100 },
        '3,1': { x: 3, y: 1, t: 'home', l: 2, paid: 612 },
        '4,1': { x: 4, y: 1, t: 'home', l: 2, paid: 612 },
        '1,2': { x: 1, y: 2, t: 'fountain', l: 1, paid: 450 },
        '2,2': { x: 2, y: 2, t: 'home', l: 2, paid: 612 },
        '3,2': { x: 3, y: 2, t: 'home', l: 1, paid: 350 },
        '4,2': { x: 4, y: 2, t: 'park', l: 1, paid: 250 },
        // Far south block (all touch y=3 road!)
        '-1,4': { x: -1, y: 4, t: 'love', l: 1, paid: 800 },
        '0,4': { x: 0, y: 4, t: 'flat', l: 1, w: 2, paid: 1200 },
        '2,4': { x: 2, y: 4, t: 'office', l: 1, w: 2, paid: 1500 }
      };
      // Winter version swaps ONLY the park slot (-1,-1) for the 2026 Christmas Tree!
      const winterCells = {
        ...baseCells,
        '-1,-1': { x: -1, y: -1, t: 'xmas_tree', l: 1, year: 2026, paid: 0 }
      };
      const cellKeys = Object.keys(baseCells);
      const avatarF = iconCanvas('avatar_f');
      const avatarM = iconCanvas('avatar_m');

      const drawCard = (kicker, headline, sub, alpha = 1, yOff = 0) => {
        if (alpha <= 0) return;
        g2.save();
        g2.globalAlpha = alpha;
        g2.textAlign = 'center';
        if (kicker) {
          g2.font = '900 20px Nunito, sans-serif';
          g2.lineWidth = 6; g2.strokeStyle = '#2E1B14'; g2.lineJoin = 'round';
          g2.strokeText(kicker, W / 2, H - 148 + yOff);
          g2.fillStyle = '#7ceeff';
          g2.fillText(kicker, W / 2, H - 148 + yOff);
        }
        g2.font = '400 72px Jersey, Nunito, sans-serif';
        g2.lineWidth = 13; g2.strokeStyle = '#2E1B14'; g2.lineJoin = 'round';
        g2.strokeText(headline, W / 2, H - 82 + yOff);
        g2.fillStyle = '#fff9eb';
        g2.fillText(headline, W / 2, H - 82 + yOff);
        if (sub) {
          g2.font = '900 24px Nunito, sans-serif';
          g2.lineWidth = 7; g2.strokeStyle = '#2E1B14';
          g2.strokeText(sub, W / 2, H - 44 + yOff);
          g2.fillStyle = '#ffe56b';
          g2.fillText(sub, W / 2, H - 44 + yOff);
        }
        g2.restore();
      };

      const drawSeasonFx = (kind, t) => {
        if (kind === 'sakura') {
          g2.fillStyle = 'rgba(255, 198, 224, 0.16)'; g2.fillRect(0, 0, W, H);
          for (let i = 0; i < 46; i++) {
            const px = ((i * 197 + t * (55 + (i % 5) * 14) + Math.sin(t * 2 + i) * 38) % (W + 80)) - 40;
            const py = ((i * 131 + t * (66 + (i % 4) * 15)) % (H + 60)) - 30;
            g2.save(); g2.translate(px, py); g2.rotate(t * 1.5 + i);
            g2.fillStyle = i % 3 === 0 ? '#ffd6e8' : '#ff99c2';
            g2.fillRect(-5, -3, 10, 6); g2.fillStyle = '#fff5fa'; g2.fillRect(-3, -2, 4, 2);
            g2.restore();
          }
        } else if (kind === 'hujan') {
          g2.fillStyle = 'rgba(22, 54, 88, 0.30)'; g2.fillRect(0, 0, W, H);
          g2.strokeStyle = 'rgba(186, 232, 255, 0.62)'; g2.lineWidth = 2;
          g2.beginPath();
          for (let i = 0; i < 110; i++) {
            const rx = ((i * 173 - t * 260) % (W + 120) + (W + 120)) % (W + 120) - 60;
            const ry = ((i * 97 + t * 720) % (H + 80)) - 40;
            g2.moveTo(rx, ry); g2.lineTo(rx - 12, ry + 28);
          }
          g2.stroke();
          for (let i = 0; i < 10; i++) {
            const ph = (t * 2 + i * 0.31) % 1;
            const px = 140 + (i * 119) % 1000, py = 240 + (i * 83) % 340;
            g2.strokeStyle = 'rgba(210, 244, 255, ' + (1 - ph) * 0.58 + ')';
            g2.lineWidth = 2; g2.beginPath(); g2.ellipse(px, py, 6 + ph * 24, 3 + ph * 11, 0, 0, Math.PI * 2); g2.stroke();
          }
        } else if (kind === 'kemarau') {
          const gr = g2.createLinearGradient(0, 0, 0, H);
          gr.addColorStop(0, 'rgba(255, 168, 66, 0.28)'); gr.addColorStop(1, 'rgba(255, 110, 42, 0.16)');
          g2.fillStyle = gr; g2.fillRect(0, 0, W, H);
          for (let i = 0; i < 28; i++) {
            const fx = (i * 163 + Math.sin(t * 0.9 + i) * 60) % W;
            const fy = 110 + (i * 97 + Math.cos(t * 1.1 + i) * 35) % (H - 210);
            g2.fillStyle = 'rgba(255, 242, 150, ' + (0.4 + 0.6 * Math.sin(t * 4.5 + i)) + ')';
            g2.fillRect(fx, fy, 4, 4);
          }
          const kx = 290 + Math.sin(t * 0.9) * 65, ky = 170 + Math.cos(t * 1.4) * 20;
          g2.strokeStyle = 'rgba(255,245,214,0.65)'; g2.lineWidth = 2;
          g2.beginPath(); g2.moveTo(kx, ky + 18); g2.quadraticCurveTo(kx - 24, ky + 80, kx - 60, ky + 135); g2.stroke();
          g2.fillStyle = '#ff6b57'; g2.beginPath(); g2.moveTo(kx, ky - 22); g2.lineTo(kx + 18, ky); g2.lineTo(kx, ky + 22); g2.lineTo(kx - 18, ky); g2.closePath(); g2.fill();
          g2.strokeStyle = '#382535'; g2.lineWidth = 3; g2.stroke();
        }
      };

      const chapters = [
        ['', 'HAPPY PIXEL', 'Every great city begins with a single road...'],
        ['STEP 01', 'BUILD FROM SCRATCH', 'Roads · Houses · Bakeries · Cafes · Parks'],
        ['YOUR MAYOR', 'CHOOSE FEMALE OR MALE', 'Customize Your Avatar & City Name Anytime'],
        ['MULTI-TILE', '1×1 TO 4×4 LANDMARKS', 'City Hall · HI Roundabout · School · Clinic'],
        ['LIVING CITY', 'COZY STREETS & COINS', 'Animated Traffic, Walkers & Golden Roof Coins'],
        ['UTILITIES', 'LIVE POWER & WATER RANGE', 'Watch Energy & Water Flow Down Every Street'],
        ['CITY BUDGET', 'SMART TAX MANAGEMENT', 'Income Tax · Sales & Corp Tax · Property Tax'],
        ['COMING SOON', 'SPRING · CHERRY BLOSSOM', 'Preview · Drifting Sakura Petals & Soft Sun'],
        ['COMING SOON', 'RAINY SEASON', 'Preview · Gentle Raindrops & Puddle Ripples'],
        ['COMING SOON', 'WARM DRY SEASON', 'Preview · Golden Sunsets & Floating Kites'],
        ['LIVE NOW', 'WINTER SNOW & CHRISTMAS', 'Falling Snow · Annual Dated Keepsake Tree'],
        ['JAN 1 EVENT', 'NEW YEAR FIREWORKS', 'Launches Automatically Right at Midnight!'],
        ['', '', '']
      ];

      state.tutorial = 'done'; state.named = true; state.mayor = 'Mayor'; state.name = 'Sunny Bay';
      state.xp = 560; state.pop = 312; state.money = 12850; state.claimed = ['natal-2026']; state.christmasTree = { '2026': true };
      paused = true; closeDialog(); choose(null);
      let lastScene = -1, lastFwPop = 0;

      rec.start(250);
      const t0 = performance.now();

      await new Promise(resolve => {
        const tick = () => {
          const t = (performance.now() - t0) / 1000;
          if (t >= DURATION) { resolve(); return; }
          const scene = Math.min(12, Math.floor(t / 5));
          const st = t - scene * 5;
          time = t * 1.15;

          if (scene !== lastScene) {
            lastScene = scene;
            choose(null);
            if (scene === 0) {
              seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 430;
              state.cells = { '-1,0': baseCells['-1,0'], '0,0': baseCells['0,0'], '1,0': baseCells['1,0'] };
              changed();
            } else if (scene === 2) {
              seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 660;
              state.cells = { ...baseCells }; changed();
            } else if (scene === 3 || scene === 4) {
              seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 660;
            } else if (scene === 5) {
              choose('power'); cursor = [0, -1];
            } else if (scene === 6) {
              seasonDateOverride = '2026-07-15T12:00:00'; state.minute = 660;
            } else if (scene === 7) {
              seasonDateOverride = '2026-04-12T10:00:00'; state.minute = 600;
              state.cells = { ...baseCells }; changed(); // NO Christmas tree in Spring!
            } else if (scene === 8) {
              seasonDateOverride = '2026-02-15T14:00:00'; state.minute = 840;
              state.cells = { ...baseCells }; changed(); // NO Christmas tree in Rainy!
            } else if (scene === 9) {
              seasonDateOverride = '2026-09-10T17:00:00'; state.minute = 1040;
              state.cells = { ...baseCells }; changed(); // NO Christmas tree in Dry!
            } else if (scene === 10) {
              seasonDateOverride = '2026-12-25T19:00:00'; state.minute = 1230;
              state.cells = { ...winterCells }; changed(); // Christmas tree appears ONLY in Winter!
            } else if (scene === 11) {
              seasonDateOverride = '2027-01-01T00:00:00'; state.minute = 1260;
              state.cells = { ...winterCells }; changed();
              fwRockets.length = 0; fwSparks.length = 0; fwNightMix = 0.88;
              startFireworks(12);
            }
          }

          if (scene === 0) {
            state.minute = 420 + st * 48;
            camera.zoom = 0.82 + st * 0.03; fit();
            [camera.x, camera.y] = coords(0, 0);
          } else if (scene === 1) {
            const count = Math.min(cellKeys.length, Math.max(3, Math.floor((st / 4.4) * cellKeys.length)));
            const sub = {};
            for (let i = 0; i < count; i++) sub[cellKeys[i]] = baseCells[cellKeys[i]];
            if (Object.keys(state.cells).length !== count) { state.cells = sub; city = calculate(state); }
            camera.zoom = 0.88; fit();
            [camera.x, camera.y] = coords(0.6, 0.5);
          } else if (scene === 2) {
            camera.zoom = 0.92; fit();
            [camera.x, camera.y] = coords(0.5 + st * 0.12, 0.5);
          } else if (scene === 3) {
            camera.zoom = 0.88 + st * 0.03; fit();
            [camera.x, camera.y] = coords(-1.2 + st * 0.5, 1.2 - st * 0.12);
          } else if (scene === 4) {
            camera.zoom = 1.22; fit();
            [camera.x, camera.y] = coords(1.4 + st * 0.28, 1.1);
          } else if (scene === 5) {
            const want = st >= 2.5 ? 'water' : 'power';
            if (mode !== want) { choose(want); cursor = want === 'power' ? [0, -1] : [1, -1]; }
            camera.zoom = 0.92; fit();
            [camera.x, camera.y] = coords(0.9, 0.3);
          } else if (scene === 6) {
            camera.zoom = 0.9; fit();
            [camera.x, camera.y] = coords(0.8, 0.6);
          } else if (scene >= 7 && scene <= 10) {
            camera.zoom = 0.92; fit();
            [camera.x, camera.y] = coords(0.2 + st * 0.2, 0.4 + Math.sin(st) * 0.15);
          } else if (scene >= 11) {
            camera.zoom = 0.86; fit();
            [camera.x, camera.y] = coords(0.4, 0.5);
            if (t - lastFwPop >= 0.68) {
              lastFwPop = t;
              burstFirework(screen.width * (0.2 + Math.random() * 0.6), screen.height * (0.16 + Math.random() * 0.22), FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)]);
            }
            drawFireworks(1 / 30);
          }

          render();
          g2.drawImage(screen, 0, 0, W, H);

          if (scene === 2) {
            const bounce = Math.sin(st * 4) * 5;
            const activeF = st >= 2.5;
            g2.fillStyle = 'rgba(26, 44, 72, 0.35)'; g2.fillRect(0, 0, W, H);
            for (const [isF, cx, img, label] of [[true, W / 2 - 140, avatarF, 'FEMALE'], [false, W / 2 + 140, avatarM, 'MALE']]) {
              const on = isF === activeF;
              const sz = on ? 168 : 140;
              const y = H / 2 - 90 - (on ? 12 + bounce * 0.4 : 0);
              g2.fillStyle = on ? '#7ad173' : '#fff5dc';
              g2.strokeStyle = '#2E1B14'; g2.lineWidth = 8;
              g2.fillRect(cx - sz / 2 - 18, y - 18, sz + 36, sz + 78);
              g2.strokeRect(cx - sz / 2 - 18, y - 18, sz + 36, sz + 78);
              g2.imageSmoothingEnabled = false;
              g2.drawImage(img, cx - sz / 2, y, sz, sz);
              g2.textAlign = 'center'; g2.font = '400 40px Jersey, Nunito, sans-serif';
              g2.fillStyle = '#2E1B14'; g2.fillText(label, cx, y + sz + 42);
            }
          } else if (scene === 6) {
            const cw = 540, ch = 186, cx = W / 2 - cw / 2, cy = H / 2 - 145;
            g2.fillStyle = '#fff5dc'; g2.strokeStyle = '#2E1B14'; g2.lineWidth = 7;
            g2.fillRect(cx, cy, cw, ch); g2.strokeRect(cx, cy, cw, ch);
            g2.textAlign = 'center';
            g2.font = '400 38px Jersey, Nunito, sans-serif'; g2.fillStyle = '#934130';
            g2.fillText('CITY BUDGET & TAX POLICY', W / 2, cy + 44);
            const pills = [['Income Tax', 'Residents', '#5eb868'], ['Sales & Corp', 'Business', '#4b9cd3'], ['Property Tax', 'Buildings', '#f0a63a']];
            pills.forEach(([a, b, col], i) => {
              const px = cx + 30 + i * 164, py = cy + 68;
              g2.fillStyle = col; g2.strokeStyle = '#2E1B14'; g2.lineWidth = 4;
              g2.fillRect(px, py, 152, 92); g2.strokeRect(px, py, 152, 92);
              g2.font = '900 18px Nunito, sans-serif'; g2.fillStyle = '#fffef5';
              g2.fillText(a, px + 76, py + 40);
              g2.font = '800 15px Nunito, sans-serif'; g2.fillStyle = '#fff7d6';
              g2.fillText(b, px + 76, py + 66);
            });
          } else if (scene === 7) drawSeasonFx('sakura', t);
          else if (scene === 8) drawSeasonFx('hujan', t);
          else if (scene === 9) drawSeasonFx('kemarau', t);

          if (scene === 12) {
            const a = Math.min(1, st / 0.6);
            g2.fillStyle = 'rgba(20, 30, 56, ' + (0.52 * a) + ')';
            g2.fillRect(0, 0, W, H);
            g2.save(); g2.globalAlpha = a; g2.textAlign = 'center';
            g2.font = '400 124px Jersey, Nunito, sans-serif';
            g2.lineWidth = 18; g2.strokeStyle = '#2E1B14'; g2.lineJoin = 'round';
            g2.strokeText('HAPPY PIXEL', W / 2, H / 2 - 22);
            g2.fillStyle = '#ffe66d'; g2.fillText('HAPPY PIXEL', W / 2, H / 2 - 22);
            g2.font = '900 34px Nunito, sans-serif'; g2.lineWidth = 9; g2.strokeStyle = '#2E1B14';
            g2.strokeText('PLAY FREE ON BROWSER & WINDOWS', W / 2, H / 2 + 44);
            g2.fillStyle = '#fff9eb'; g2.fillText('PLAY FREE ON BROWSER & WINDOWS', W / 2, H / 2 + 44);
            g2.font = '800 24px Nunito, sans-serif'; g2.lineWidth = 7; g2.strokeStyle = '#2E1B14';
            g2.strokeText('yourkhun.github.io/happy-pixel-public  ·  itch.io', W / 2, H / 2 + 94);
            g2.fillStyle = '#7ceeff'; g2.fillText('yourkhun.github.io/happy-pixel-public  ·  itch.io', W / 2, H / 2 + 94);
            g2.restore();
          } else {
            const fade = Math.min(1, st / 0.35, (5 - st) / 0.35);
            const yOff = (1 - Math.min(1, st / 0.32)) * 22;
            const [k, h, s] = chapters[scene];
            drawCard(k, h, s, fade, yOff);
          }

          g2.fillStyle = 'rgba(255,245,220,0.28)'; g2.fillRect(0, 0, W, 5);
          g2.fillStyle = '#ffe66d'; g2.fillRect(0, 0, (t / DURATION) * W, 5);

          setTimeout(tick, 33);
        };
        tick();
      });

      rec.stop();
      await stopped;
      ac.close().catch(() => {});
      const blob = new Blob(chunks, { type: mime });
      const arr = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      const step = 0x8000;
      for (let i = 0; i < arr.length; i += step) {
        bin += String.fromCharCode.apply(null, arr.subarray(i, i + step));
      }
      return { mime, size: arr.length, b64: btoa(bin) };
    });

    fs.writeFileSync(OUT_FILE, Buffer.from(result.b64, 'base64'));
    console.log('ENGLISH YOUTUBE TRAILER READY:', OUT_FILE);
    console.log('MIME:', result.mime, 'SIZE:', Math.round(result.size / 1024), 'KiB');
  } finally {
    await browser.close();
  }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
