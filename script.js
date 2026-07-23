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

// ===== 3D AVATAR =====

(function initAvatar() {
    const canvas = document.getElementById('avatar-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(
        20, 
        canvas.clientWidth / canvas.clientHeight, 
        0.1, 
        1000
    );
    camera.position.z = 60;
    camera.position.y = 1.5;

    const renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        alpha: true, 
        antialias: true 
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = true;
    controls.minDistance = 0;
    controls.maxDistance = 10;
    controls.target.set(0, 0.75, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0x00e5ff, 1);
    directionalLight1.position.set(5, 5, 5);
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0x9d4edd, 0.8);
    directionalLight2.position.set(-5, 5, -5);
    scene.add(directionalLight2);

    // Load model with Draco support
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    let model;
    loader.load(
        'models/Abhi.glb',
        (gltf) => {
            model = gltf.scene;
            // Debug log to see model dimensions and center
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            console.log('Model size:', size);
            console.log('Model center:', center);
            
            // Scale to fit vertically with plenty of padding
            const scale = 0.65/ size.y;
            model.scale.setScalar(scale);
            
            // Center and adjust position to show full body
            model.position.sub(center.multiplyScalar(scale));
            model.position.x +=0.0; // Lift slightly up
            scene.add(model);
        },
        undefined,
        (error) => {
            console.error('An error happened loading the model:', error);
        }
    );

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        if (model) {
            model.rotation.y += 0.005;
        }
        renderer.render(scene, camera);
    }
    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
})();
