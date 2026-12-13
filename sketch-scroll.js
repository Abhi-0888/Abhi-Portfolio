// =====================================================================
// HERO SKETCH PORTRAIT — WebGL ink-reveal animation
// Plays automatically on page load. Portrait draws itself stroke-by-stroke
// then holds as a glowing hologram with 3D tilt on hover.
// Falls back to <img> on no-WebGL / reduced-motion.
// =====================================================================

(function initHeroSketch() {
  const portrait = document.getElementById('sketchPortrait');
  const canvas   = document.getElementById('sketchCanvas');
  const fallback = document.getElementById('sketchFallback');
  const pen      = document.getElementById('sketchPen');
  if (!portrait || !canvas) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl || reduce) { useFallback(); return; }

  function useFallback() {
    canvas.style.display = 'none';
    if (fallback) { fallback.style.display = 'block'; fallback.style.opacity = '1'; }
    if (pen) pen.style.display = 'none';
    portrait.classList.add('complete');
  }

  // ── WebGL setup ─────────────────────────────────────────────────────────────
  const uni = {};

  const vs = `attribute vec2 p; varying vec2 vUv;
    void main(){ vUv=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;

  const fs = `precision highp float; varying vec2 vUv;
    uniform sampler2D uInk, uT;
    uniform float uDraw, uClock, uHold;
    void main(){
      vec4 tc  = texture2D(uT, vUv);
      float t  = (tc.r*255.*256. + tc.g*255.) / 65535.;
      float ink = texture2D(uInk, vUv).r;
      if(ink < .004) discard;

      float vis   = step(t, uDraw);
      float fresh = clamp(1.-(uDraw-t)/.06, 0., 1.) * step(t, uDraw) * step(uDraw, 1.0);

      vec3 cyan = vec3(0.,.90,1.), vio = vec3(.66,.43,1.);
      vec3 col  = mix(cyan, vio, smoothstep(.12,.95, vUv.y));
      col = mix(col, vec3(.85,1.,1.), fresh * .85);

      /* holographic sweep once complete */
      float sw = exp(-pow((vUv.y - fract(uClock*.18))*14., 2.)) * uHold;
      col += sw * vec3(.5,.8,1.) * .9;

      float a = ink * vis * (1. + fresh*.8 + sw*.4);
      gl_FragColor = vec4(col * clamp(a,0.,1.), clamp(a,0.,1.));
    }`;

  const mkShader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };

  let ready = false;
  try {
    const prog = gl.createProgram();
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    ['uInk','uT','uDraw','uClock','uHold'].forEach(n => uni[n] = gl.getUniformLocation(prog, n));
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const loadTex = (src, unit, filter) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        res();
      };
      img.onerror = rej; img.src = src;
    });

    Promise.all([
      loadTex('sketch/portrait-ink.png',  0, gl.LINEAR),
      loadTex('sketch/portrait-time.png', 1, gl.NEAREST),
    ]).then(() => {
      gl.uniform1i(uni.uInk, 0);
      gl.uniform1i(uni.uT,   1);
      ready = true;
      resize();
      startAnimation();
    }).catch(useFallback);

  } catch(e) { console.warn('Hero sketch WebGL failed', e); useFallback(); }

  // ── Canvas sizing ───────────────────────────────────────────────────────────
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w   = Math.round(canvas.clientWidth * dpr);
    if (canvas.width !== w) { canvas.width = canvas.height = w; }
    if (ready) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  addEventListener('resize', resize);

  // ── Import pen path lazily (non-blocking) ───────────────────────────────────
  let PEN = null;
  import('./sketch/pen-tips.js').then(m => { PEN = m.default; }).catch(() => {});

  // ── Animation state ─────────────────────────────────────────────────────────
  // draw: 0 → 1 over DRAW_DURATION ms, then holds at 1
  const DRAW_DURATION = 2800;   // ms — full draw time (faster = lower)
  let startTime  = null;
  let drawVal    = 0;           // 0..1 current draw progress
  let holdVal    = 0;           // 0..1 hologram hold
  let complete   = false;

  // 3D tilt
  let mx = 0, my = 0, smx = 0, smy = 0;
  portrait.addEventListener('mousemove', e => {
    const r = portrait.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width  - .5;
    my = (e.clientY - r.top)  / r.height - .5;
  });
  portrait.addEventListener('mouseleave', () => { mx = 0; my = 0; });

  function startAnimation() {
    // Small delay so the page has settled before drawing starts
    setTimeout(() => {
      startTime = performance.now();
      requestAnimationFrame(frame);
    }, 400);
  }

  function frame(now) {
    requestAnimationFrame(frame);

    // Advance draw progress
    if (!complete) {
      const elapsed = now - (startTime || now);
      drawVal = Math.min(1, elapsed / DRAW_DURATION);
      // Ease-in-out for the draw progress so it starts and ends smoothly
      const eased = drawVal < .5
        ? 4 * drawVal * drawVal * drawVal
        : 1 - Math.pow(-2 * drawVal + 2, 3) / 2;

      if (drawVal >= 1) {
        complete = true;
        portrait.classList.add('complete');
      }

      drawVal = eased; // use eased value for rendering
    }

    // Hold glow ramps in after drawing completes
    if (complete) holdVal = Math.min(1, holdVal + 0.02);

    // ── Render ────────────────────────────────────────────────────────────────
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uni.uDraw,  drawVal >= 1 ? 1.06 : drawVal);
    gl.uniform1f(uni.uClock, now / 1000);
    gl.uniform1f(uni.uHold,  holdVal);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // ── Pen tip ───────────────────────────────────────────────────────────────
    if (pen && PEN && !complete) {
      pen.style.opacity = '1';
      const i = Math.min(PEN.length - 1, Math.floor(drawVal * (PEN.length - 1)));
      pen.style.left = (PEN[i][0] * 100) + '%';
      pen.style.top  = (PEN[i][1] * 100) + '%';
    } else if (pen) {
      pen.style.opacity = '0';
    }

    // ── 3D tilt (after drawing done) ──────────────────────────────────────────
    smx += (mx - smx) * .08;
    smy += (my - smy) * .08;
    if (complete) {
      portrait.style.transform =
        `perspective(900px) rotateX(${-smy * 10}deg) rotateY(${smx * 12}deg)`;
    }
  }

})();


// =====================================================================
// FX LAYER — card spotlights, magnetic buttons, staggered skill tags,
// animated section title underlines, parallax orbs, ink cursor trail.
// =====================================================================
(function initFx() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine   = matchMedia('(pointer: fine)').matches;

  // Parallax orbs
  if (!reduce) {
    const oa = Object.assign(document.createElement('div'), { className: 'fx-orb a' });
    const ob = Object.assign(document.createElement('div'), { className: 'fx-orb b' });
    document.body.prepend(oa, ob);
    addEventListener('scroll', () => {
      oa.style.transform = `translate3d(${Math.sin(scrollY / 700) * 60}px,${scrollY * -.12}px,0)`;
      ob.style.transform = `translate3d(${Math.cos(scrollY / 800) * -60}px,${scrollY * -.07}px,0)`;
    }, { passive: true });
  }

  // Ink trail cursor
  if (!reduce && fine) {
    const tc = Object.assign(document.createElement('canvas'), { id: 'fxTrail' });
    document.body.appendChild(tc);
    const tctx = tc.getContext('2d');
    const fit = () => { tc.width = innerWidth; tc.height = innerHeight; };
    fit(); addEventListener('resize', fit);
    const pts = [];
    addEventListener('mousemove', e => {
      pts.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (pts.length > 24) pts.shift();
    });
    (function tickTrail() {
      tctx.clearRect(0, 0, tc.width, tc.height);
      tctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], q = pts[i - 1];
        p.life *= .92;
        tctx.strokeStyle = `rgba(0,229,255,${p.life * .65})`;
        tctx.lineWidth   = 1 + p.life * 2;
        tctx.shadowColor = '#00e5ff'; tctx.shadowBlur = 7;
        tctx.beginPath(); tctx.moveTo(q.x, q.y); tctx.lineTo(p.x, p.y); tctx.stroke();
      }
      while (pts.length && pts[0].life < .03) pts.shift();
      requestAnimationFrame(tickTrail);
    })();
  }

  // Magnetic buttons
  if (!reduce && fine) {
    document.querySelectorAll('.btn, .about-link').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = ''; el.style.transition = 'transform .5s cubic-bezier(.2,.9,.3,1.4)';
      });
      el.addEventListener('mouseenter', () => { el.style.transition = 'transform .1s'; });
    });
  }

  // Card spotlights
  document.querySelectorAll('.info-card, .project-card, .skill-category').forEach(card => {
    const spot = document.createElement('div');
    spot.className = 'fx-spot'; card.prepend(spot);
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      spot.style.setProperty('--my', (e.clientY - r.top)  + 'px');
    });
  });

  // Section title underlines
  document.querySelectorAll('.section-title').forEach(t =>
    t.appendChild(Object.assign(document.createElement('span'), { className: 'fx-line' })));

  // Staggered skill tags
  document.querySelectorAll('.skill-category').forEach(cat =>
    cat.querySelectorAll('.skill-tag').forEach((tag, i) => {
      tag.style.setProperty('--i', i); tag.classList.add('fx-pre');
    }));

  const fxIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('fx-in');
    e.target.querySelectorAll?.('.skill-tag').forEach(t => t.classList.remove('fx-pre'));
    fxIO.unobserve(e.target);
  }), { threshold: .25 });
  document.querySelectorAll('.section-title, .skill-category').forEach(el => fxIO.observe(el));

})();
