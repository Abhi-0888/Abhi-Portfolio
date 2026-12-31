// Gold-dust portrait. Every angle is drawn from its own sketch; the dust flows between them.
(() => {
  const cv = document.getElementById('goldPortrait');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const G = 430, N = 90000, KEYS = [0, 45, 90, 180];
  // eyes: [x, y, half width, half height] in each source image
  const VIEWS = [
    ['front', [[410, 432, 46, 19], [608, 432, 46, 19]]],
    ['quarter', [[55, 177, 17, 8], [141, 177, 19, 8]]],
    ['side', [[70, 178, 14, 8]]],
    ['back', []]
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let V = [], S = 0, img, buf, angle = 0, goal = 0, hover = false, drag = null, px = -1e4, py = -1e4, next = 2500, seen = true;
  const ox = new Float32Array(N), oy = new Float32Array(N);

  const load = ([name, eyes]) => new Promise((ok, no) => {
    const i = new Image();
    i.onerror = no;
    i.onload = () => {
      const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      c.width = i.width; c.height = i.height; g.drawImage(i, 0, 0);
      const a = g.getImageData(0, 0, i.width, i.height).data;
      let top = i.height, bot = 0;
      for (let y = 0; y < i.height; y++) for (let x = 0; x < i.width; x++)
        if (a[(y * i.width + x) * 4 + 3] > 128) { top = Math.min(top, y); bot = Math.max(bot, y); }
      let sum = 0, n = 0;                                    // centre on the head, not the shoulders
      for (let y = top; y < top + (bot - top) * 0.6; y++) for (let x = 0; x < i.width; x++)
        if (a[(y * i.width + x) * 4 + 3] > 128) { sum += x; n++; }
      const k = G * 0.95 / (bot - top), dx = G / 2 - sum / n * k, dy = G * 0.025 - top * k;
      c.width = c.height = G; g.drawImage(i, dx, dy, i.width * k, i.height * k);
      const d = g.getImageData(0, 0, G, G).data;
      g.clearRect(0, 0, G, G); g.filter = 'blur(3px)'; g.drawImage(i, dx, dy, i.width * k, i.height * k);
      const soft = g.getImageData(0, 0, G, G).data, pts = [];
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        const m = (y * G + x) * 4;
        if (d[m + 3] < 128) continue;
        const l = Math.max(0, Math.min(1, (d[m] + (d[m] - soft[m]) * 0.9) / 255));
        let eye = 9;
        for (const [ex, ey, w, h] of eyes) {
          const u = (x - (ex * k + dx)) / (w * k), v = (y - (ey * k + dy)) / (h * k);
          if (u * u + v * v < 1) eye = v / Math.sqrt(1 - u * u);
        }
        pts.push([(x + Math.random() - 0.5) / G - 0.5, (y + Math.random() - 0.5) / G - 0.5, Math.pow(l, 2.1), eye]);
      }
      const out = new Float32Array(N * 4);                    // scan order keeps rows together in a morph
      for (let j = 0; j < N; j++) out.set(pts[Math.floor(j * pts.length / N)], j * 4);
      ok(out);
    };
    i.src = `sketch/view-${name}.png`;
  });

  function resize() {
    S = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!S) return;
    cv.width = cv.height = S;
    img = ctx.createImageData(S, S); buf = new Uint32Array(img.data.buffer);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!seen || !S) return;
    buf.fill(0);
    // at rest the angle always lands on a real drawing, so faces never overlap
    const want = hover || drag !== null || still ? goal : [0, 0, 45, 0, -45][Math.floor(t / 3500) % 5];
    angle += (want - angle) * 0.07;
    const a = Math.min(180, Math.abs(angle)), flip = angle < 0 ? -1 : 1;
    const i = a <= 45 ? 0 : a <= 90 ? 1 : 2;
    let q = (a - KEYS[i]) / (KEYS[i + 1] - KEYS[i]);
    q = q * q * (3 - 2 * q);
    const A = V[i], B = V[i + 1], burst = Math.sin(q * Math.PI);
    let blink = 0;
    if (!still && t > next) {
      const b = (t - next) / 230;
      if (b >= 1) next = t + 2500 + Math.random() * 3000; else blink = Math.sin(b * Math.PI);
    }
    const R = S * 0.1, dot = Math.max(1, Math.ceil(S / G - 0.3));
    for (let j = 0; j < N; j++) {
      const m = j * 4;
      // mirrored views cross over smoothly at the front
      const f = flip < 0 ? -1 : 1, fa = i === 0 ? 1 + (f - 1) * q : f, fb = f;
      let X = (0.5 + A[m] * fa * (1 - q) + B[m] * fb * q) * S;
      let Y = (0.5 + A[m + 1] * (1 - q) + B[m + 1] * q) * S;
      const src = q < 0.5 ? A : B;
      let tone = A[m + 2] * (1 - q) + B[m + 2] * q;
      const eye = src[m + 3];
      if (blink > 0.05 && eye < 9 && eye < 2 * blink - 1) tone = eye > 2 * blink - 1.35 ? 0.05 : 0.6;
      X += Math.sin(j * 12.9) * burst * S * 0.012;
      let tx = 0, ty = 0;
      const dx = X - px, dy = Y - py, d = Math.hypot(dx, dy);
      if (d < R && j % 4 === 0) {                             // a few loose grains only
        const p = (1 - d / R) * S * 0.022;
        tx = dx / (d || 1) * p + Math.sin(j + t * 0.006) * p * 0.4;
        ty = dy / (d || 1) * p + Math.cos(j + t * 0.006) * p * 0.4;
      }
      ox[j] += (tx - ox[j]) * 0.14; oy[j] += (ty - oy[j]) * 0.14;
      X = X + ox[j] | 0; Y = Y + oy[j] | 0;
      if (X < 0 || Y < 0 || X >= S - dot || Y >= S - dot) continue;
      const glint = still ? 0 : Math.max(0, Math.sin(j * 78.2 + t * 0.002) - 0.97) * 8;
      const b = Math.min(1, tone + glint), al = (20 + 235 * b) * Math.min(1, (S * 0.98 - Y) / (S * 0.14)) | 0;
      if (al <= 0) continue;
      const col = ((al << 24) | ((90 + 140 * b) << 16) | ((135 + 110 * b) << 8) | (180 + 75 * b)) >>> 0;
      for (let v = 0; v < dot; v++) for (let u = 0; u < dot; u++) buf[(Y + v) * S + X + u] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const snap = a => [-180, -90, -45, 0, 45, 90, 180].reduce((b, k) => Math.abs(k - a) < Math.abs(b - a) ? k : b);
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, a: angle }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
    px = u * S; py = (e.clientY - r.top) / r.height * S; hover = true;
    // hover turns up to the side view; drag to go all the way to the back
    goal = drag ? snap(drag.a - (e.clientX - drag.x) / r.width * 260) : snap((u - 0.5) * 180);
  });
  const end = () => drag = null;
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { hover = false; drag = null; px = py = -1e4; });
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(cv);
  Promise.all(VIEWS.map(load)).then(v => { V = v; resize(); new ResizeObserver(resize).observe(cv); requestAnimationFrame(frame); });
})();
