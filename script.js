// ========================================
// ABISEKH PORTFOLIO - CYBER/QUANTUM THEME
// ========================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ===== MATRIX RAIN CANVAS =====
(function initMatrixRain() {
    const canvas = document.createElement('canvas');
    canvas.id = 'matrixCanvas';
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.06;';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*<>?/|\\[]{}~`アイウエオカキクケコサシスセソΨΩΔΛΣΠ∞⊕⊗';
    const FONT_SIZE = 14;
    const COL_W = 16;

    let W, H, cols, drops, speeds;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        cols = Math.floor(W / COL_W);
        drops = Array.from({length: cols}, () => Math.random() * -100);
        speeds = Array.from({length: cols}, () => 0.3 + Math.random() * 0.7);
    }

    resize();
    window.addEventListener('resize', resize);

    function drawMatrix() {
        ctx.fillStyle = 'rgba(2,6,23,0.06)';
        ctx.fillRect(0, 0, W, H);
        ctx.font = FONT_SIZE + 'px monospace';

        for (let i = 0; i < cols; i++) {
            const y = Math.floor(drops[i]) * FONT_SIZE;
            const ch = chars[Math.floor(Math.random() * chars.length)];

            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.fillText(ch, i * COL_W, y);

            ctx.fillStyle = 'rgba(0,255,65,0.75)';
            const trail = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(trail, i * COL_W, y - FONT_SIZE);

            ctx.fillStyle = 'rgba(0,200,50,0.35)';
            for (let t = 2; t < 6; t++) {
                const tc = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(tc, i * COL_W, y - FONT_SIZE * t);
            }

            drops[i] += speeds[i];
            if (drops[i] * FONT_SIZE > H && Math.random() > 0.97) {
                drops[i] = Math.random() * -20;
                speeds[i] = 0.3 + Math.random() * 0.7;
            }
        }
    }

    setInterval(drawMatrix, 40);
})();

// ===== GLITCH EFFECT ON HERO TITLE =====
(function initGlitch() {
    const h1 = document.querySelector('.hero-content h1');
    if (!h1) return;
    setInterval(() => {
        if (Math.random() > 0.92) {
            h1.classList.add('glitch-active');
            setTimeout(() => h1.classList.remove('glitch-active'), 150);
        }
    }, 2500);
})();

// Initialize Typed.js
if (document.getElementById('typewriter')) {
    new Typed('#typewriter', {
        strings: [
            'Cybersecurity Specialist',
            'Quantum Computing Researcher',
            'Full Stack Developer',
            '3D Digital Artist',
            'Autonomous AI Architect',
            'Zero-Trust Engineer'
        ],
        typeSpeed: 55,
        backSpeed: 35,
        loop: true,
        cursorChar: '_',
        backDelay: 2000,
    });
}

// CV Download
const openPdfBtn = document.getElementById('openPdfButton');
if (openPdfBtn) {
    openPdfBtn.addEventListener('click', function() {
        window.open('cv.pdf', '_blank');
    });
}

// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ===== MOBILE MENU =====
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinksEl = document.getElementById('navLinks');
if (mobileMenuBtn && navLinksEl) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navLinksEl.classList.toggle('open');
    });

    navLinksEl.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navLinksEl.classList.remove('open');
        });
    });
}

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ===== ACTIVE LINK HIGHLIGHTING =====
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (scrollY >= sectionTop - 120) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href.slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// ===== SCROLL ANIMATIONS =====
const animateObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('[data-animate]').forEach(el => {
    animateObserver.observe(el);
});

// ===== STAT COUNTER ANIMATION =====
let statsCounted = false;
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !statsCounted) {
            statsCounted = true;
            document.querySelectorAll('.stat-number').forEach(stat => {
                const target = parseInt(stat.getAttribute('data-count'));
                let current = 0;
                const increment = target / 40;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    stat.textContent = Math.floor(current);
                }, 40);
            });
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
    statsObserver.observe(statsSection);
}

// ===== PROJECT FILTERING =====
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        projectCards.forEach((card, index) => {
            const category = card.getAttribute('data-category');

            if (filter === 'all' || category === filter) {
                card.classList.remove('hidden');
                card.style.animation = `fadeInUp 0.4s ease ${index * 0.05}s backwards`;
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===== CURSOR GLOW EFFECT =====
const cursorGlow = document.getElementById('cursorGlow');
if (cursorGlow) {
    let mouseX = 0, mouseY = 0;
    let glowX = 0, glowY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateGlow() {
        glowX += (mouseX - glowX) * 0.08;
        glowY += (mouseY - glowY) * 0.08;
        cursorGlow.style.left = glowX + 'px';
        cursorGlow.style.top = glowY + 'px';
        requestAnimationFrame(animateGlow);
    }
    animateGlow();
}

// ===== HERO PARTICLES =====
const heroParticles = document.getElementById('heroParticles');
if (heroParticles) {
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('hero-particle');
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (15 + Math.random() * 15) + 's';
        const size = 2 + Math.random() * 3;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.opacity = 0.2 + Math.random() * 0.3;
        heroParticles.appendChild(particle);
    }
}

// ===== PROJECT CARD TILT EFFECT =====
projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});


// ========================================
// ART GALLERY - Intersection Observer
// ========================================
const galleryObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '50px'
});

document.querySelectorAll('.model-showcase').forEach(showcase => {
    galleryObserver.observe(showcase);
});

// ===== SCROLL PROGRESS BAR =====
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgress.style.width = pct + '%';
    }, { passive: true });
}

// ===== BACK TO TOP BUTTON =====
const backToTop = document.getElementById('backToTop');
if (backToTop) {
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== PAPER CARD HOVER NEON TRACE =====
document.querySelectorAll('.paper-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mouse-x', x + '%');
        card.style.setProperty('--mouse-y', y + '%');
    });
});

// ===== CUSTOM CURSOR =====
(function initCursor() {
    const dot  = document.createElement('div');
    const ring = document.createElement('div');
    dot.className  = 'cursor-dot';
    dot.textContent = '∞';
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    document.addEventListener('mousemove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.left = mx + 'px';
        dot.style.top  = my + 'px';
    });

    (function animateRing() {
        rx += (mx - rx) * 0.12;
        ry += (my - ry) * 0.12;
        ring.style.left = rx + 'px';
        ring.style.top  = ry + 'px';
        requestAnimationFrame(animateRing);
    })();

    const hoverTargets = 'a, button, .btn, .project-card, .blog-card, .paper-card, .skill-tag, .info-card, .agent-fab, .agent-launch-btn, input, textarea, [role="button"]';

    document.addEventListener('mouseover', (e) => {
        if (e.target.closest(hoverTargets)) {
            dot.classList.add('hover');
            ring.classList.add('hover');
        }
    });

    document.addEventListener('mouseout', (e) => {
        if (e.target.closest(hoverTargets)) {
            dot.classList.remove('hover');
            ring.classList.remove('hover');
        }
    });

    document.addEventListener('click', (e) => {
        const ripple = document.createElement('div');
        ripple.className = 'cursor-ripple';
        ripple.style.left = e.clientX + 'px';
        ripple.style.top  = e.clientY + 'px';
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
})();

// ===== LIVING SKETCH PORTRAIT =====
(function initLivingSketch() {
    'use strict';

    const wrapper = document.getElementById('living-sketch');
    const canvas  = document.getElementById('sketch-canvas');
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    const IMG_SRC = 'models/port.png';

    // ── State ──────────────────────────────────────────────────────────────────
    let img         = null;
    let imgData     = null;      // raw pixel data of the source image
    let edgeData    = null;      // computed edge map (0–255 per pixel)
    let revealProg  = 0;         // 0–1 overall reveal progress
    let isComplete  = false;
    let sweepDone   = false;

    // Tilt state
    let tiltX = 0, tiltY = 0;   // current applied tilt (degrees)
    let targetTX = 0, targetTY = 0;
    let rafTilt = null;

    // ── Canvas sizing ──────────────────────────────────────────────────────────
    function resize() {
        const size  = wrapper.getBoundingClientRect();
        const dpr   = window.devicePixelRatio || 1;
        canvas.width  = size.width  * dpr;
        canvas.height = size.height * dpr;
        ctx.scale(dpr, dpr);
        if (isComplete) drawFinal(1);
        else drawReveal(revealProg);
    }

    // ── Image loading + edge detection ────────────────────────────────────────
    function loadImage() {
        img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            buildEdgeMap();
            observeScroll();
            bindMouse();
        };
        img.onerror = () => {
            // Fallback: just show a placeholder text if image fails
            ctx.fillStyle = 'rgba(0,229,255,0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        img.src = IMG_SRC;
    }

    // Sobel edge detection on a small offscreen canvas for the reveal mask
    function buildEdgeMap() {
        const size = 256; // work at lower res for perf
        const off  = document.createElement('canvas');
        off.width  = off.height = size;
        const octx = off.getContext('2d');

        // Draw image grayscale
        octx.drawImage(img, 0, 0, size, size);
        const data = octx.getImageData(0, 0, size, size);
        const px   = data.data;

        // Convert to grayscale luminance array
        const gray = new Float32Array(size * size);
        for (let i = 0; i < size * size; i++) {
            const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
            gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
        }

        // Sobel operator
        const edges = new Uint8Array(size * size);
        for (let y = 1; y < size - 1; y++) {
            for (let x = 1; x < size - 1; x++) {
                const i = y * size + x;
                const gx =
                    -gray[i - size - 1] - 2 * gray[i - 1] - gray[i + size - 1] +
                     gray[i - size + 1] + 2 * gray[i + 1] + gray[i + size + 1];
                const gy =
                    -gray[i - size - 1] - 2 * gray[i - size] - gray[i - size + 1] +
                     gray[i + size - 1] + 2 * gray[i + size] + gray[i + size + 1];
                edges[i] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 2.5);
            }
        }

        edgeData = { edges, size };
        imgData  = { width: img.naturalWidth || size, height: img.naturalHeight || size };

        // Initial draw
        drawReveal(0);
    }

    // ── Drawing ────────────────────────────────────────────────────────────────
    const W = () => canvas.width  / (window.devicePixelRatio || 1);
    const H = () => canvas.height / (window.devicePixelRatio || 1);

    function drawReveal(progress) {
        // progress 0–1
        const w = W(), h = H();
        ctx.clearRect(0, 0, w, h);

        if (!img) return;

        // Phase breakdown:
        //   0.00–0.15  faint pencil texture
        //   0.15–0.50  edge-aware top-to-bottom line reveal
        //   0.50–0.85  image fades in behind edge lines
        //   0.85–1.00  full image, final ink pass + sweep

        const p = Math.max(0, Math.min(1, progress));

        // ── 1. Background tint ────────────────────────────────────────────────
        ctx.fillStyle = `rgba(5,8,30,${0.6 - p * 0.6})`;
        ctx.fillRect(0, 0, w, h);

        // ── 2. Base image (fades in from p=0.4) ───────────────────────────────
        if (p > 0.4) {
            const imgAlpha = Math.min(1, (p - 0.4) / 0.45);
            ctx.globalAlpha = imgAlpha;
            ctx.drawImage(img, 0, 0, w, h);
            ctx.globalAlpha = 1;
        }

        // ── 3. Edge-aware reveal mask ─────────────────────────────────────────
        // We draw a dark overlay and cut it away using edge lines
        if (p < 0.95 && edgeData) {
            const revealLine = p * h * 1.3; // leading edge of reveal (goes slightly past bottom)
            const { edges, size } = edgeData;
            const scaleX = w / size;
            const scaleY = h / size;

            // Dark mask above reveal line, fading below
            const maskAlpha = Math.max(0, 1 - p * 1.1);
            ctx.fillStyle = `rgba(5,8,30,${maskAlpha})`;
            ctx.fillRect(0, 0, w, h);

            // Draw edge strokes in the reveal zone
            const lineAlpha = Math.min(1, p * 2);
            ctx.strokeStyle = `rgba(0,0,0,${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.lineCap = 'round';

            const bandH = h * 0.35; // how tall the active drawing band is

            for (let sy = 0; sy < size; sy++) {
                const wy = sy * scaleY;
                const distFromFront = revealLine - wy;
                if (distFromFront < 0 || distFromFront > bandH) continue;

                // Stroke opacity based on distance from leading edge
                const strokeAlpha = Math.min(1, distFromFront / (bandH * 0.5));

                for (let sx = 0; sx < size; sx++) {
                    const edgeVal = edges[sy * size + sx];
                    if (edgeVal < 30) continue;

                    const wx = sx * scaleX;
                    const len = (edgeVal / 255) * 2.5 + 0.5;
                    // Add slight random wobble for sketch feel
                    const wobble = (Math.sin(sx * 7.3 + sy * 3.1) * 0.8);

                    ctx.globalAlpha = strokeAlpha * (edgeVal / 255) * 0.9;
                    ctx.beginPath();
                    ctx.moveTo(wx + wobble, wy);
                    ctx.lineTo(wx + wobble + len, wy + len * 0.3);
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
        }

        // ── 4. Pencil grain overlay (early phase) ─────────────────────────────
        if (p < 0.6) {
            const grainAlpha = (1 - p / 0.6) * 0.18;
            ctx.globalAlpha = grainAlpha;
            // Draw fine horizontal pencil lines
            ctx.strokeStyle = '#1a1a2e';
            ctx.lineWidth = 0.4;
            for (let y = 0; y < h; y += 2.2) {
                ctx.beginPath();
                ctx.moveTo(0, y + Math.sin(y * 0.3) * 0.5);
                ctx.lineTo(w, y + Math.sin(y * 0.3 + 1) * 0.5);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

        // ── 5. Final light sweep (p > 0.92) ───────────────────────────────────
        if (p > 0.92 && !sweepDone) {
            const sweepP = (p - 0.92) / 0.08;
            const sweepX = sweepP * (w + 80) - 40;
            const grad = ctx.createLinearGradient(sweepX - 60, 0, sweepX + 60, 0);
            grad.addColorStop(0,   'rgba(255,255,255,0)');
            grad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
            grad.addColorStop(1,   'rgba(255,255,255,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            if (sweepP >= 1) sweepDone = true;
        }
    }

    function drawFinal(progress) {
        drawReveal(progress);
    }

    // ── Scroll-driven reveal ───────────────────────────────────────────────────
    function observeScroll() {
        // On mobile / reduced-motion: skip to complete immediately
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            revealProg = 1;
            isComplete = true;
            drawReveal(1);
            return;
        }

        function onScroll() {
            const rect   = wrapper.getBoundingClientRect();
            const viewH  = window.innerHeight;
            // Start reveal when element enters viewport, complete when it's fully scrolled past
            const start  = viewH * 0.9;    // element top enters 90% from top
            const end    = viewH * -0.1;   // element bottom exits at top 10%

            // Map rect.top from start→end to progress 0→1
            const raw    = (start - rect.top) / (start - end);
            const target = Math.max(0, Math.min(1, raw));

            revealProg = target;
            drawReveal(revealProg);

            if (revealProg >= 1 && !isComplete) {
                isComplete = true;
                wrapper.classList.add('sweep-active');
                setTimeout(() => wrapper.classList.remove('sweep-active'), 700);
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll(); // run once on load
    }

    // ── Mouse 3D tilt + cursor tracking ───────────────────────────────────────
    function bindMouse() {
        const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (isMobile) return;

        function animateTilt() {
            const EASE = 0.09;
            tiltX += (targetTX - tiltX) * EASE;
            tiltY += (targetTY - tiltY) * EASE;

            const rx = tiltY * 6;   // vertical mouse → rotate X (pitch)
            const ry = tiltX * 6;   // horizontal mouse → rotate Y (yaw)

            wrapper.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
            rafTilt = requestAnimationFrame(animateTilt);
        }
        animateTilt();

        wrapper.addEventListener('mousemove', (e) => {
            if (!isComplete) return;
            const rect = wrapper.getBoundingClientRect();
            // Normalise to -1 → +1
            targetTX = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
            targetTY = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
        });

        wrapper.addEventListener('mouseleave', () => {
            targetTX = 0;
            targetTY = 0;
        });
    }

    // ── Init ──────────────────────────────────────────────────────────────────
    resize();
    window.addEventListener('resize', resize, { passive: true });
    loadImage();
})();
