// Composites exact itch.io Cover (630x500), Banner (1200x300), and Embed Background (1920x1080)
// using the generated pixel-art diorama cover & Happy Pixel's exact bundled fonts (Jersey 10 + Nunito).
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(process.cwd(), 'itch-kit');
const COVER_RAW = 'C:\\Users\\rafih\\.gemini\\antigravity\\brain\\db928fd3-bba5-49da-b0a1-f4b48bca4732\\cover_raw_1798100869432.jpg';

const jerseyB64 = fs.readFileSync(path.join(process.cwd(), 'assets', 'jersey.woff2')).toString('base64');
const nunitoB64 = fs.readFileSync(path.join(process.cwd(), 'assets', 'nunito.woff2')).toString('base64');
const coverRawB64 = fs.readFileSync(COVER_RAW).toString('base64');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN, headless: true });
  try {
    const p = await browser.newPage();

    const fontCss = `
      @font-face { font-family: 'Jersey'; src: url('data:font/woff2;base64,${jerseyB64}') format('woff2'); }
      @font-face { font-family: 'Nunito'; src: url('data:font/woff2;base64,${nunitoB64}') format('woff2'); font-weight: 400 900; }
      html, body { margin: 0; padding: 0; overflow: hidden; background: transparent; }
    `;

    // 1. Cover 630 x 500
    await p.setViewportSize({ width: 630, height: 500 });
    await p.setContent(`<!doctype html><html><head><style>${fontCss}
      .wrap { position:relative; width:630px; height:500px; overflow:hidden; }
      .bg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 68%; }
      .titleBox { position:absolute; top:20px; left:0; right:0; text-align:center; }
      .logo {
        font: 400 84px/0.86 Jersey, sans-serif; color:#ffe66d; letter-spacing:2px;
        -webkit-text-stroke: 8px #2e1b14; paint-order: stroke fill;
        text-shadow: 0 7px 0 #5b3120, 0 12px 24px rgba(46,27,20,.38);
      }
      .sub {
        display:inline-block; margin-top:8px; padding:4px 16px; border-radius:999px;
        background:#fff6dc; border:3px solid #2e1b14; color:#5a3426;
        font: 900 13px/1 Nunito, sans-serif; letter-spacing:1.4px;
        box-shadow: 0 3px 0 #2e1b14;
      }
      .badge {
        position:absolute; right:14px; bottom:14px; padding:5px 11px; border-radius:8px;
        background:#63c46a; border:3px solid #2e1b14; color:#fffdf5;
        font: 900 12px/1 Nunito, sans-serif; box-shadow: 0 3px 0 #2e1b14;
      }
    </style></head><body>
      <div class="wrap">
        <img class="bg" src="data:image/jpeg;base64,${coverRawB64}">
        <div class="titleBox">
          <div class="logo">HAPPY PIXEL</div>
          <div class="sub">COZY CITY BUILDER</div>
        </div>
        <div class="badge">WEB · WINDOWS</div>
      </div>
    </body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(OUT, 'cover-630x500.png') });

    // 2. Banner 1200 x 300
    await p.setViewportSize({ width: 1200, height: 300 });
    await p.setContent(`<!doctype html><html><head><style>${fontCss}
      .wrap { position:relative; width:1200px; height:300px; overflow:hidden; background:#4ca6c9; }
      .bg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 55%; filter:saturate(1.06); }
      .scrim { position:absolute; inset:0; background:linear-gradient(90deg, rgba(28,46,74,.78) 0%, rgba(28,46,74,.45) 48%, rgba(28,46,74,.18) 100%); }
      .content { position:relative; z-index:2; height:100%; display:flex; flex-direction:column; justify-content:center; padding-left:56px; }
      .logo {
        font: 400 96px/0.86 Jersey, sans-serif; color:#ffe66d; letter-spacing:2px;
        -webkit-text-stroke: 9px #2e1b14; paint-order: stroke fill;
        text-shadow: 0 7px 0 #4d291a;
      }
      .tag {
        margin-top:10px; font: 900 22px/1.2 Nunito, sans-serif; color:#fff9eb;
        -webkit-text-stroke: 4px #2e1b14; paint-order: stroke fill;
      }
      .pills { display:flex; gap:10px; margin-top:16px; }
      .pill {
        padding:6px 14px; border-radius:999px; background:#fff5db; border:3px solid #2e1b14;
        color:#4e2e24; font: 900 13px/1 Nunito, sans-serif; box-shadow:0 3px 0 #2e1b14;
      }
      .pill.green { background:#7ad173; color:#1f4025; }
    </style></head><body>
      <div class="wrap">
        <img class="bg" src="data:image/jpeg;base64,${coverRawB64}">
        <div class="scrim"></div>
        <div class="content">
          <div class="logo">HAPPY PIXEL</div>
          <div class="tag">Bangun kota cozy impianmu di tepi sungai!</div>
          <div class="pills">
            <span class="pill green">FREE TO PLAY</span>
            <span class="pill">CEWE / COWO</span>
            <span class="pill">HTML5 &amp; WINDOWS</span>
            <span class="pill">4 MUSIM &amp; EVENT</span>
          </div>
        </div>
      </div>
    </body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(OUT, 'itch-banner.png') });

    // 3. Embed Background 1920 x 1080 (serene twilight pixel-art frame leaving center calm!)
    await p.setViewportSize({ width: 1920, height: 1080 });
    await p.setContent(`<!doctype html><html><head><style>${fontCss}</style></head><body><canvas id="c" width="1920" height="1080"></canvas></body></html>`);
    await p.evaluate(() => {
      const cv = document.getElementById('c');
      const g = cv.getContext('2d');
      const W = 1920, H = 1080;

      // Pixel-stepped cozy twilight sky gradient
      const bands = [
        '#1b2b4a','#203356','#253c63','#2b4570','#314f7c',
        '#385989','#3e6292','#355582','#2b466f','#22385c','#1a2c48'
      ];
      const bh = Math.ceil(H / bands.length);
      bands.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * bh, W, bh + 1); });

      // Subtle atmospheric radial center glow (helps the embed frame pop!)
      const rg = g.createRadialGradient(W / 2, H * 0.44, 120, W / 2, H * 0.44, 920);
      rg.addColorStop(0, 'rgba(130, 198, 232, 0.22)');
      rg.addColorStop(1, 'rgba(20, 32, 54, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);

      // Crisp deterministic pixel stars (concentrated toward top & sides)
      let s = 42;
      const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 160; i++) {
        const x = Math.floor(rnd() * (W / 4)) * 4;
        const y = Math.floor(rnd() * (H * 0.72 / 4)) * 4;
        const big = rnd() > 0.85;
        g.fillStyle = rnd() > 0.65 ? '#fff8cc' : rnd() > 0.3 ? '#d8f3ff' : '#9cc8f0';
        g.globalAlpha = 0.35 + rnd() * 0.55;
        g.fillRect(x, y, big ? 4 : 2, big ? 4 : 2);
      }
      g.globalAlpha = 1;

      // Soft crescent moon top-right
      g.fillStyle = '#ffefc2'; g.beginPath(); g.arc(1710, 150, 44, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#203356'; g.beginPath(); g.arc(1730, 138, 38, 0, Math.PI * 2); g.fill();

      // Distant layered pixel hills along bottom edge
      const drawHill = (baseY, amp, freq, col, step = 16) => {
        g.fillStyle = col;
        for (let x = 0; x < W; x += step) {
          const y = Math.floor((baseY + Math.sin(x * freq) * amp + Math.cos(x * freq * 0.43) * amp * 0.5) / 8) * 8;
          g.fillRect(x, y, step, H - y);
        }
      };
      drawHill(835, 38, 0.0045, '#1d3654', 16);
      drawHill(895, 28, 0.0062, '#172c46', 16);
      drawHill(960, 18, 0.008, '#13243b', 16);

      // Tiny warm glowing distant village windows on left & right flanks only (center calm!)
      const drawFlankHouse = (hx, hy, hw, hh) => {
        g.fillStyle = '#0e1b2d';
        g.fillRect(hx, hy - hh, hw, hh);
        g.beginPath(); g.moveTo(hx - 6, hy - hh); g.lineTo(hx + hw / 2, hy - hh - 16); g.lineTo(hx + hw + 6, hy - hh); g.closePath(); g.fill();
        g.fillStyle = '#ffd970';
        for (let wy = hy - hh + 10; wy < hy - 10; wy += 16) {
          for (let wx = hx + 8; wx < hx + hw - 10; wx += 14) {
            if (rnd() > 0.28) g.fillRect(wx, wy, 6, 8);
          }
        }
      };
      [[80, 960, 48, 56],[140, 972, 40, 44],[210, 956, 56, 72],[290, 974, 42, 48],
       [1570, 970, 44, 52],[1635, 954, 58, 76],[1715, 972, 42, 46],[1780, 960, 50, 62]].forEach(h => drawFlankHouse(...h));

      // Subtle floating pixel sparkle dots on far left/right
      for (const [cx, cy, c] of [[120,240,'#ffd86b'],[210,410,'#ff8dc2'],[1760,360,'#7ceeff'],[1650,510,'#ffd86b']]) {
        g.fillStyle = c; g.globalAlpha = 0.45;
        g.fillRect(cx - 6, cy, 12, 2); g.fillRect(cx, cy - 6, 2, 12);
      }
      g.globalAlpha = 1;
    });
    await p.screenshot({ path: path.join(OUT, 'itch-background.png') });
    console.log('Generated cover-630x500.png, itch-banner.png, and itch-background.png');
  } finally {
    await browser.close();
  }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
