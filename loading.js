// Lively interactive loading screen for Happy Pixel Public (EN default, ID supported).
// Keeps our signature bouncing pixel house mascot surrounded by clouds, stars, swaying trees,
// chimney puffs, a tiny passing car, animated progress bar, and tap-to-cheer mascot interaction!
(() => {
  let lang = 'en';
  try {
    const saved = localStorage.getItem('happy-pixel-public.lang');
    lang = (saved === 'id' || saved === 'en') ? saved : 'en';
  } catch {}
  const isId = lang === 'id';

  const box = document.createElement('div');
  box.id = 'hpLoading';
  box.style.cssText = [
    'position:fixed;inset:0;z-index:99999;',
    'background:linear-gradient(180deg,#243b5c 0%,#305077 58%,#223857 100%);',
    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;',
    'font:800 16px/1.25 Nunito,monospace,sans-serif;color:#fdf0d5;',
    'transition:opacity .45s;text-align:center;user-select:none;cursor:pointer;padding:16px'
  ].join('');
  box.innerHTML =
    '<canvas width="192" height="96" style="width:min(460px,88vw);height:auto;image-rendering:pixelated;border-radius:14px;border:3px solid #182942;box-shadow:0 8px 24px rgba(10,18,32,.42)"></canvas>' +
    '<div style="font:900 32px/1 monospace;letter-spacing:1.5px;color:#ffe66d;text-shadow:0 3px 0 #1b2c46">Happy Pixel</div>' +
    '<div style="width:min(240px,68vw);height:10px;background:#1a2b44;border:2px solid #fdf0d5;border-radius:999px;padding:1px;box-sizing:border-box"><div id="hpLoadBar" style="height:100%;width:8%;background:linear-gradient(90deg,#70d46b,#ffe66d);border-radius:999px;transition:width .12s linear"></div></div>' +
    '<div id="hpLoadTip" style="font-size:15px;min-height:20px;color:#fff6df"></div>' +
    '<div id="hpLoadHint" style="font-size:12px;color:#9cd4f5;opacity:.9"></div>';
  document.body.appendChild(box);

  const cv = box.querySelector('canvas');
  const c = cv.getContext('2d');
  const bar = box.querySelector('#hpLoadBar');
  const tipEl = box.querySelector('#hpLoadTip');
  const hintEl = box.querySelector('#hpLoadHint');

  const tips = isId
    ? ['Menyiram bunga sakura…', 'Membangunkan warga…', 'Memanggang roti hangat…', 'Menyalakan lampu kota…']
    : ['Watering the sakura trees…', 'Waking up the citizens…', 'Baking warm croissants…', 'Turning on the city lights…'];

  const rect = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const heart = (x, y, col = '#ff7b93') => {
    rect(col, x, y, 2, 2); rect(col, x + 3, y, 2, 2);
    rect(col, x, y + 1, 5, 2); rect(col, x + 1, y + 3, 3, 1); rect(col, x + 2, y + 4, 1, 1);
  };
  const tree = (x, y, leaf1, leaf2, sway) => {
    rect('#6d432e', x + 4, y + 10, 3, 7);
    rect(leaf1, x + 1 + sway, y + 3, 9, 8);
    rect(leaf1, x + 2 + sway, y + 1, 7, 10);
    rect(leaf2, x + 2 + sway, y + 2, 5, 4);
  };
  const cloud = (x, y, w) => {
    rect('#d9eefc', x, y + 3, w, 5);
    rect('#ffffff', x + 3, y + 1, w - 6, 5);
    rect('#ffffff', x + 6, y, Math.max(4, w - 12), 2);
  };

  // Interactive particles (hearts, gold stars, chimney puffs)
  const fx = [];
  const puffs = [];
  let tapCount = 0, boost = 0, happyUntil = 0, lastPuff = 0;

  const cheer = (px, py) => {
    tapCount++;
    boost = 11;
    happyUntil = performance.now() + 550;
    const cols = ['#ff7b93', '#ffe66d', '#7ceeff', '#ff9ec4', '#ffffff'];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.9 + (i / 7) * Math.PI * 0.8 + (Math.random() - 0.5) * 0.2;
      const spd = 24 + Math.random() * 28;
      fx.push({
        x: px, y: py,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 14,
        t: 0, d: 0.75 + Math.random() * 0.35,
        kind: i % 2 === 0 ? 'heart' : 'star',
        col: cols[i % cols.length]
      });
    }
  };

  box.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect();
    let cx = 96, cy = 50;
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      cx = ((e.clientX - r.left) / r.width) * 192;
      cy = ((e.clientY - r.top) / r.height) * 96;
    }
    cheer(cx, cy);
  });

  const start = performance.now();
  let prev = start;
  let loaded = document.readyState === 'complete';
  let done = false;
  addEventListener('load', () => { loaded = true; });

  const stars = [[18,12],[42,8],[76,14],[118,9],[152,16],[176,10],[30,26],[164,28],[96,7]];

  function draw(now) {
    const t = now - start;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (boost > 0) boost = Math.max(0, boost - dt * 28);

    // 1. Cozy gradient pixel sky
    rect('#253e61', 0, 0, 192, 34);
    rect('#2f507a', 0, 34, 192, 26);
    rect('#3d6491', 0, 60, 192, 16);

    // Twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const on = Math.floor(t / 350 + i * 1.7) % 3 !== 0;
      rect(on ? '#fff8cc' : '#85add6', sx, sy, 1, 1);
    }

    // Soft crescent moon top-right
    rect('#ffefc2', 166, 12, 8, 8);
    rect('#ffefc2', 168, 10, 4, 12);
    rect('#ffefc2', 164, 14, 12, 4);
    rect('#253e61', 169, 11, 7, 7);

    // Drifting pixel clouds
    cloud(((t * 0.012) % 230) - 34, 16, 26);
    cloud(((t * 0.008 + 115) % 230) - 34, 26, 20);

    // Distant hills + cozy ground + tiny street
    rect('#3d7a64', 0, 66, 192, 10);
    rect('#5ca85e', 0, 72, 192, 12);
    rect('#4b5568', 0, 82, 192, 10);
    rect('#7f8a99', 0, 81, 192, 1);
    rect('#7f8a99', 0, 92, 192, 1);
    rect('#5ca85e', 0, 93, 192, 3);
    // Dashed road stripes
    for (let rx = 4; rx < 192; rx += 16) rect('#ffe88a', rx, 86, 7, 1);

    // Swaying sakura & pine trees framing our mascot!
    const sw = Math.round(Math.sin(t / 520));
    tree(24, 57, '#e27098', '#ffa8c8', sw);
    tree(44, 59, '#398a52', '#64c265', -sw);
    tree(136, 59, '#398a52', '#64c265', sw);
    tree(156, 57, '#e27098', '#ffa8c8', -sw);

    // Cute pixel car cruising across the road
    const carX = ((t * 0.042) % 224) - 24;
    rect('#2b2029', carX + 1, 86, 3, 2); rect('#2b2029', carX + 10, 86, 3, 2);
    rect('#f5b841', carX, 82, 14, 4);
    rect('#ffe484', carX + 3, 79, 8, 3);
    rect('#9ae8ff', carX + 5, 80, 5, 2);
    rect('#fff8b8', carX + 13, 83, 2, 2); // headlight

    // Chimney puffs rising gently
    if (now - lastPuff > 420) {
      lastPuff = now;
      puffs.push({ x: 105, y: 40, vy: -12, t: 0, d: 1.4 });
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.t += dt;
      if (p.t >= p.d) { puffs.splice(i, 1); continue; }
      p.y += p.vy * dt; p.x += Math.sin(p.t * 4) * 4 * dt;
      const sz = p.t < 0.5 ? 2 : 3;
      c.globalAlpha = (1 - p.t / p.d) * 0.7;
      rect('#ffffff', p.x, p.y, sz, sz);
      c.globalAlpha = 1;
    }

    // Center signature bouncing Happy Pixel House Mascot!
    const hop = Math.round(Math.abs(Math.sin(t / 220)) * 6 + boost);
    const mx = 64;
    const y = 47 - hop;
    const shadowW = Math.max(10, 22 - hop * 0.8);
    rect('#2b5c41', mx + 32 - shadowW / 2, 74, shadowW, 2); // shadow on grass

    // Little chimney
    rect('#9f433e', mx + 39, y + 1, 4, 6);
    // Red pitched pixel roof
    for (let i = 0; i < 8; i++) rect('#c8534f', mx + 30 - i * 2, y + i, 4 + i * 4, 1);
    rect('#e36e66', mx + 29, y + 2, 6, 1); // roof highlight
    // Warm cream house body
    rect('#fdf0d5', mx + 19, y + 8, 26, 17);
    rect('#edd8b2', mx + 19, y + 23, 26, 2);

    // Mascot eyes (happy ^ ^ when tapped, periodic blink otherwise!)
    const cheered = now < happyUntil;
    const blink = t % 1900 < 120;
    if (cheered) {
      rect('#4a2c2a', mx + 24, y + 14, 1, 1); rect('#4a2c2a', mx + 25, y + 13, 2, 1); rect('#4a2c2a', mx + 27, y + 14, 1, 1);
      rect('#4a2c2a', mx + 35, y + 14, 1, 1); rect('#4a2c2a', mx + 36, y + 13, 2, 1); rect('#4a2c2a', mx + 38, y + 14, 1, 1);
    } else {
      rect('#4a2c2a', mx + 25, y + 13, 3, blink ? 1 : 3);
      rect('#4a2c2a', mx + 36, y + 13, 3, blink ? 1 : 3);
      if (!blink) { rect('#ffffff', mx + 25, y + 13, 1, 1); rect('#ffffff', mx + 36, y + 13, 1, 1); }
    }
    // Rosy cheeks & smile
    rect('#ff9fae', mx + 22, y + 17, 3, 2); rect('#ff9fae', mx + 39, y + 17, 3, 2);
    rect('#4a2c2a', mx + 29, y + 18, 1, 1); rect('#4a2c2a', mx + 30, y + 19, 4, 1); rect('#4a2c2a', mx + 34, y + 18, 1, 1);

    // Ambient floating pixel hearts around mascot
    heart(mx + 8, 63 - (t / 62) % 30);
    heart(mx + 51, 63 - (t / 62 + 15) % 30);

    // Interactive tap bursts
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      if (f.t >= f.d) { fx.splice(i, 1); continue; }
      f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 42 * dt;
      c.globalAlpha = Math.max(0, 1 - f.t / f.d);
      if (f.kind === 'heart') heart(f.x, f.y, f.col);
      else { rect(f.col, f.x - 1, f.y, 3, 1); rect(f.col, f.x, f.y - 1, 1, 3); }
      c.globalAlpha = 1;
    }

    // Progress bar & tips
    const minMs = 2400;
    const pct = Math.min(100, Math.round((t / minMs) * 100));
    bar.style.width = Math.max(8, pct) + '%';
    tipEl.textContent = tips[Math.floor(t / 850) % tips.length];
    hintEl.textContent = tapCount > 0
      ? (isId ? 'Yey! ×' + tapCount + ' ♡' : 'Yay! ×' + tapCount + ' ♡')
      : (isId ? 'Ketuk rumah untuk menyapa! ♡' : 'Tap the house to say hi! ♡');

    if (loaded && t >= minMs && !done) {
      done = true;
      bar.style.width = '100%';
      box.style.opacity = '0';
      box.style.pointerEvents = 'none';
      setTimeout(() => box.remove(), 460);
    } else if (!done) {
      requestAnimationFrame(draw);
    }
  }
  requestAnimationFrame(draw);
})();
