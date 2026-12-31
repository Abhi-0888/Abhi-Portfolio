// Front-face gold glitter portrait: blinks, twinkles, and scatters around the pointer.
(() => {
  const cv = document.getElementById('goldPortrait');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const CFG = { count: 80000, radius: 0.14, spread: 0.09, loose: 0.4, dust: 700 };
  const G = 430, EYES = [[410, 432], [608, 432]];          // eye centres in view-front.webp
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let P = [], D = [], S = 0, img, buf, px = -1e4, py = -1e4, next = 2500, seen = true;

  function build(i) {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    c.width = c.height = G;
    const k = G * 0.95 / i.height, dx = (G - i.width * k) / 2, dy = G * 0.025;
    g.drawImage(i, dx, dy, i.width * k, i.height * k);
    const d = g.getImageData(0, 0, G, G).data;
    g.clearRect(0, 0, G, G); g.filter = 'blur(3px)'; g.drawImage(i, dx, dy, i.width * k, i.height * k);
    const soft = g.getImageData(0, 0, G, G).data, pts = [];
    const solid = (x, y) => d[(y * G + x) * 4 + 3] > 128;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      if (!solid(x, y)) continue;
      const m = (y * G + x) * 4;
      const l = Math.max(0, Math.min(1, (d[m] + (d[m] - soft[m])) / 255));
      let eye = 9;
      for (const [ex, ey] of EYES) {
        const u = (x - ex * k - dx) / (46 * k), v = (y - ey * k - dy) / (19 * k);
        if (u * u + v * v < 1) eye = v / Math.sqrt(1 - u * u);
      }
      const edge = !solid(Math.max(0, x - 5), y) || !solid(Math.min(G - 1, x + 5), y) || !solid(x, Math.max(0, y - 5));
      pts.push([x, y, Math.pow(l, 2), eye, edge]);
    }
    P = Array.from({ length: CFG.count }, (_, j) => {
      const [x, y, tone, eye, edge] = pts[Math.floor(j * pts.length / CFG.count)];
      return { x: (x + Math.random() - 0.5) / G, y: (y + Math.random() - 0.5) / G, tone, eye, edge: edge && Math.random() < 0.5,
        loose: Math.random() < CFG.loose ? 0.3 + Math.random() * 0.7 : 0.04,
        a: Math.random() * 6.28, spark: Math.random() < 0.012, ox: 0, oy: 0 };
    });
    D = Array.from({ length: CFG.dust }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.28, big: Math.random() < 0.05 }));
  }

  function resize() {
    S = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!S) return;
    cv.width = cv.height = S;
    img = ctx.createImageData(S, S); buf = new Uint32Array(img.data.buffer);
  }

  function dot(x, y, s, r, g, b, a) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x > S - s || y > S - s || a <= 0) return;
    const c = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) {
      const n = (y + v) * S + x + u;
      if ((buf[n] >>> 24) < a) buf[n] = c;
    }
  }

  // bright grain with a four-point glint
  function sparkle(x, y, s, a) {
    dot(x, y, s, 255, 246, 214, a);
    for (let n = 1; n <= 2; n++) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      dot(x + u * n * s, y + v * n * s, s, 255, 214, 140, a / (n + 1) | 0);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!seen || !S) return;
    buf.fill(0);
    let blink = 0;
    if (!still && t > next) {
      const q = (t - next) / 240;
      if (q >= 1) next = t + 2500 + Math.random() * 3000; else blink = Math.sin(q * Math.PI);
    }
    const R = S * CFG.radius, size = Math.max(1, Math.ceil(S / G - 0.3)), time = still ? 0 : t * 0.001;
    for (const p of P) {
      let X = p.x * S, Y = p.y * S, tx = 0, ty = 0;
      const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy);
      if (d < R) {                                           // loose grains fly, the rest hold the face
        const f = (1 - d / R) * S * CFG.spread * p.loose, w = p.a + time * 3;
        tx = (dx / (d || 1) + Math.cos(w) * 0.8) * f;
        ty = (dy / (d || 1) + Math.sin(w) * 0.8) * f;
      }
      const ease = d < R ? 0.14 : 0.05;                      // burst quickly, settle slowly
      p.ox += (tx - p.ox) * ease; p.oy += (ty - p.oy) * ease;
      X += p.ox; Y += p.oy;
      if (p.edge) {                                          // dust peeling off the outline
        const q = (time * 0.25 + p.a) % 1;
        X += Math.cos(p.a * 3) * q * S * 0.025; Y -= q * S * 0.02;
      }
      let tone = p.tone;
      if (blink > 0.05 && p.eye < 9 && p.eye < 2 * blink - 1) tone = p.eye > 2 * blink - 1.35 ? 0.05 : 0.6;
      const tw = Math.sin(p.a * 40 + time * 2.5);
      const fade = Math.min(1, (0.98 - p.y) / 0.16);
      const moved = Math.min(1, Math.hypot(p.ox, p.oy) / (S * 0.02));
      if (p.spark && tw > 0.6 && (tone > 0.15 || moved)) { sparkle(X, Y, size, 255 * fade | 0); continue; }
      const b = Math.min(1, tone * (1 + 0.25 * tw) + moved * 0.4);
      dot(X, Y, size, 120 + 135 * b, 80 + 150 * b, 40 + 140 * b * b, (25 + 230 * b) * fade | 0);
    }
    for (const m of D) {                                     // floating glitter around the head
      const x = (m.x + Math.sin(time * 0.3 + m.a) * 0.015) * S, y = ((m.y - time * 0.008) % 1 + 1) % 1 * S;
      const a = 40 + 180 * Math.abs(Math.sin(time * 1.3 + m.a)) | 0;
      if (m.big) sparkle(x, y, size, a); else dot(x, y, size, 240, 190, 110, a);
    }
    ctx.putImageData(img, 0, 0);
  }

  const move = e => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * S; py = (e.clientY - r.top) / r.height * S; };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', move);
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(n => cv.addEventListener(n, () => px = py = -1e4));
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(cv);
  const i = new Image();
  i.onload = () => { build(i); resize(); new ResizeObserver(resize).observe(cv); requestAnimationFrame(frame); };
  i.src = 'assets/images/portrait/view-front.webp';
})();
