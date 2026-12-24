// Loading screen Happy Pixel Public (EN default, ID supported). Keeps the bouncing pixel house mascot!
(() => {
  let lang = 'en';
  try {
    const saved = localStorage.getItem('happy-pixel-public.lang');
    lang = (saved === 'id' || saved === 'en') ? saved : 'en';
  } catch {}
  const box = document.createElement('div');
  box.id = 'hpLoading';
  box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#2f4a6d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:bold 18px monospace;color:#fdf0d5;transition:opacity .45s;text-align:center';
  box.innerHTML = '<canvas width="64" height="48" style="width:min(320px,70vw);image-rendering:pixelated"></canvas><div style="font-size:28px">Happy Pixel</div><div></div>';
  document.body.appendChild(box);

  const c = box.querySelector('canvas').getContext('2d');
  const text = box.lastChild;
  const tips = lang === 'id'
    ? ['Menyiram bunga…', 'Membangunkan warga…', 'Menyiapkan toko roti…', 'Menyalakan lampu kota…']
    : ['Watering the flowers…', 'Waking up the citizens…', 'Warming up the bakery…', 'Turning on city lights…'];
  const rect = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const heart = (x, y) => {
    rect('#ff7b93', x, y, 2, 2); rect('#ff7b93', x + 3, y, 2, 2);
    rect('#ff7b93', x, y + 1, 5, 2); rect('#ff7b93', x + 1, y + 3, 3, 1); rect('#ff7b93', x + 2, y + 4, 1, 1);
  };
  const start = performance.now();
  let loaded = document.readyState === 'complete';
  addEventListener('load', () => loaded = true);

  function draw(now) {
    const t = now - start;
    const hop = Math.round(Math.abs(Math.sin(t / 220)) * 6);
    const y = 18 - hop;
    c.clearRect(0, 0, 64, 48);
    rect('#24395a', 22 + hop / 2, 43, 20 - hop, 2);
    for (let i = 0; i < 8; i++) rect('#c8534f', 30 - i * 2, y + i, 4 + i * 4, 1);
    rect('#fdf0d5', 19, y + 8, 26, 17);
    const blink = t % 1800 < 120;
    rect('#4a2c2a', 25, y + 13, 3, blink ? 1 : 3);
    rect('#4a2c2a', 36, y + 13, 3, blink ? 1 : 3);
    rect('#ff9fae', 22, y + 17, 3, 2); rect('#ff9fae', 39, y + 17, 3, 2);
    rect('#4a2c2a', 29, y + 18, 1, 1); rect('#4a2c2a', 30, y + 19, 4, 1); rect('#4a2c2a', 34, y + 18, 1, 1);
    heart(7, 34 - (t / 60) % 30);
    heart(52, 34 - (t / 60 + 15) % 30);
    text.textContent = tips[Math.floor(t / 900) % tips.length];

    if (loaded && t > 1800) {
      box.style.opacity = 0;
      setTimeout(() => box.remove(), 450);
    } else requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
