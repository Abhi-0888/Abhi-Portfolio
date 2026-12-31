// ========================================
// DIGITAL ART GALLERY — Interactive JS
// ========================================

(function () {
    'use strict';

    const ARTWORKS = [
        {
            src: 'assets/images/arts/art1.webp',
            download: 'assets/images/arts/art1.jpeg',
            title: 'Eclipse of the Soul',
            desc: 'Threshold of Becoming — the journey from despair to hope. A lone figure stands at the edge of a cliff, holding a radiant orb as golden butterflies ascend into a split sky of fire and calm.',
            number: '01'
        },
        {
            src: 'assets/images/arts/art2.webp',
            download: 'assets/images/arts/art2.jpeg',
            title: 'The Weight of Time',
            desc: 'Bearer of Time — the constant interplay between creation and loss. An hourglass embedded in the spine, sand flowing endlessly as she walks a path through wildflowers.',
            number: '02'
        },
        {
            src: 'assets/images/arts/art3.webp',
            download: 'assets/images/arts/art3.jpg',
            title: 'The Archive of Forgotten Dreams',
            desc: 'Even the dreams we abandon never truly disappear. A cosmic library where every jar holds a captured dream, lit by a nebula overhead.',
            number: '03'
        },
        {
            src: 'assets/images/arts/art4.webp',
            download: 'assets/images/arts/art4.jpeg',
            title: 'The Bridge Between Shadows',
            desc: 'Transformation is a journey built upon the fragments of who we have been. Two figures on opposing cliffs — ice and fire — connected by fragile stone bridges.',
            number: '04'
        }
    ];

    // ===== MATRIX RAIN (same vibe as main page) =====
    (function initMatrixRain() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const canvas = document.createElement('canvas');
        canvas.id = 'matrixCanvas';
        canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.05;';
        document.body.insertBefore(canvas, document.body.firstChild);

        const ctx = canvas.getContext('2d');
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*<>?/|\\[]{}~`アイウエオΨΩΔΛΣΠ∞⊕⊗✦★';
        const COL_W = 16;
        let W, H, cols, drops, speeds;

        function resize() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
            cols = Math.floor(W / COL_W);
            drops = Array.from({ length: cols }, () => Math.random() * -100);
            speeds = Array.from({ length: cols }, () => 0.3 + Math.random() * 0.7);
        }

        resize();
        window.addEventListener('resize', resize);

        function draw() {
            ctx.fillStyle = 'rgba(2,6,23,0.06)';
            ctx.fillRect(0, 0, W, H);
            ctx.font = '14px monospace';
            for (let i = 0; i < cols; i++) {
                const y = Math.floor(drops[i]) * 14;
                ctx.fillStyle = 'rgba(0,229,255,0.85)';
                ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * COL_W, y);
                ctx.fillStyle = 'rgba(157,78,221,0.5)';
                ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * COL_W, y - 14);
                drops[i] += speeds[i];
                if (drops[i] * 14 > H && Math.random() > 0.97) {
                    drops[i] = Math.random() * -20;
                }
            }
        }

        let matrixTimer = setInterval(draw, 45);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(matrixTimer);
                matrixTimer = null;
            } else if (!matrixTimer) {
                matrixTimer = setInterval(draw, 45);
            }
        });
    })();

    // ===== STAR FIELD CANVAS =====
    (function initStarField() {
        const canvas = document.getElementById('starCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let stars = [];
        let shootingStars = [];
        let W, H, mouseX = 0.5, mouseY = 0.5;

        function resize() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
            stars = Array.from({ length: 220 }, () => ({
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 1.8 + 0.3,
                alpha: Math.random() * 0.7 + 0.2,
                twinkleSpeed: 0.01 + Math.random() * 0.03,
                twinkleOffset: Math.random() * Math.PI * 2,
                parallax: 0.02 + Math.random() * 0.08,
                hue: Math.random() > 0.7 ? 280 : 190
            }));
        }

        resize();
        window.addEventListener('resize', resize);

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX / W;
            mouseY = e.clientY / H;
        });

        function spawnShootingStar() {
            if (Math.random() > 0.992) {
                shootingStars.push({
                    x: Math.random() * W,
                    y: Math.random() * H * 0.4,
                    len: 60 + Math.random() * 100,
                    speed: 8 + Math.random() * 12,
                    angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
                    life: 1
                });
            }
        }

        let frame = 0;
        function animate() {
            ctx.clearRect(0, 0, W, H);
            frame++;

            for (const s of stars) {
                const twinkle = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset) * 0.3 + 0.7;
                const px = s.x + (mouseX - 0.5) * s.parallax * 80;
                const py = s.y + (mouseY - 0.5) * s.parallax * 80;

                ctx.beginPath();
                ctx.arc(px, py, s.r * twinkle, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${s.hue}, 80%, 75%, ${s.alpha * twinkle})`;
                ctx.fill();

                if (s.r > 1.2 && twinkle > 0.85) {
                    ctx.beginPath();
                    ctx.arc(px, py, s.r * 3, 0, Math.PI * 2);
                    ctx.fillStyle = `hsla(${s.hue}, 80%, 75%, ${s.alpha * 0.15})`;
                    ctx.fill();
                }
            }

            spawnShootingStar();
            shootingStars = shootingStars.filter(ss => {
                ss.x += Math.cos(ss.angle) * ss.speed;
                ss.y += Math.sin(ss.angle) * ss.speed;
                ss.life -= 0.02;

                const grad = ctx.createLinearGradient(
                    ss.x, ss.y,
                    ss.x - Math.cos(ss.angle) * ss.len,
                    ss.y - Math.sin(ss.angle) * ss.len
                );
                grad.addColorStop(0, `rgba(0,229,255,${ss.life * 0.8})`);
                grad.addColorStop(1, 'rgba(157,78,221,0)');

                ctx.beginPath();
                ctx.moveTo(ss.x, ss.y);
                ctx.lineTo(
                    ss.x - Math.cos(ss.angle) * ss.len,
                    ss.y - Math.sin(ss.angle) * ss.len
                );
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2;
                ctx.stroke();

                return ss.life > 0;
            });

            requestAnimationFrame(animate);
        }

        animate();
    })();

    // ===== CUSTOM CURSOR (same as main page) =====
    (function initCursor() {
        const dot = document.createElement('div');
        const ring = document.createElement('div');
        dot.className = 'cursor-dot';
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
            dot.style.top = my + 'px';
        });

        (function animateRing() {
            rx += (mx - rx) * 0.12;
            ry += (my - ry) * 0.12;
            ring.style.left = rx + 'px';
            ring.style.top = ry + 'px';
            requestAnimationFrame(animateRing);
        })();

        const hoverTargets = 'a, button, .btn, .collage-card, .collage-expand, .lightbox-close, .lightbox-prev, .lightbox-next, input, textarea, [role="button"]';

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
            ripple.style.top = e.clientY + 'px';
            document.body.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    })();

    // ===== CURSOR GLOW =====
    (function initCursorGlow() {
        const glow = document.getElementById('cursorGlow');
        if (!glow) return;

        let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function animate() {
            glowX += (mouseX - glowX) * 0.08;
            glowY += (mouseY - glowY) * 0.08;
            glow.style.left = glowX + 'px';
            glow.style.top = glowY + 'px';
            requestAnimationFrame(animate);
        }
        animate();
    })();

    // ===== NAVBAR (same behavior as main page) =====
    (function initNav() {
        const navbar = document.getElementById('navbar');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navLinks = document.getElementById('navLinks');

        if (navbar) {
            window.addEventListener('scroll', () => {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
            }, { passive: true });
        }

        if (mobileMenuBtn && navLinks) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenuBtn.classList.toggle('active');
                navLinks.classList.toggle('open');
            });

            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenuBtn.classList.remove('active');
                    navLinks.classList.remove('open');
                });
            });
        }
    })();

    // ===== BACK TO TOP =====
    (function initBackToTop() {
        const btn = document.getElementById('backToTop');
        if (!btn) return;

        window.addEventListener('scroll', () => {
            btn.classList.toggle('visible', window.scrollY > 400);
        }, { passive: true });

        btn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    })();

    // ===== COLLAGE CARD REVEAL =====
    (function initReveal() {
        const cards = document.querySelectorAll('.collage-card');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, i * 120);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        cards.forEach(card => observer.observe(card));
    })();

    // ===== 3D TILT ON COLLAGE CARDS =====
    (function initTilt() {
        document.querySelectorAll('[data-tilt]').forEach(card => {
            const inner = card.querySelector('.collage-card-inner');
            if (!inner) return;

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                inner.style.transform = `
                    rotateX(${-y * 12}deg)
                    rotateY(${x * 12}deg)
                    scale(1.02)
                `;
            });

            card.addEventListener('mouseleave', () => {
                inner.style.transform = 'rotateX(0) rotateY(0) scale(1)';
            });
        });
    })();

    // ===== LIGHTBOX =====
    (function initLightbox() {
        const lightbox   = document.getElementById('lightbox');
        const imgWrap    = document.getElementById('lightboxImgWrap');
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxInfo = document.getElementById('lightboxInfo');
        const closeBtn   = document.getElementById('lightboxClose');
        const prevBtn    = document.getElementById('lightboxPrev');
        const nextBtn    = document.getElementById('lightboxNext');
        const counter    = document.getElementById('lightboxCounter');
        const zoomBtn    = document.getElementById('lbZoom');
        const shareBtn   = document.getElementById('lbShare');
        const dlBtn      = document.getElementById('lbDownload');

        if (!lightbox) return;

        let currentIndex = 0;
        let isZoomed = false;

        // Build dot indicators
        ARTWORKS.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.className = 'lightbox-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Go to artwork ' + (i + 1));
            dot.addEventListener('click', () => showArt(i));
            counter.appendChild(dot);
        });

        function updateDots() {
            counter.querySelectorAll('.lightbox-dot').forEach((d, i) => {
                d.classList.toggle('active', i === currentIndex);
            });
        }

        function showArt(index) {
            currentIndex = ((index % ARTWORKS.length) + ARTWORKS.length) % ARTWORKS.length;
            const art = ARTWORKS[currentIndex];

            // Reset zoom on nav
            if (isZoomed) toggleZoom();

            // Fade transition
            lightboxImg.style.opacity = '0';
            setTimeout(() => {
                lightboxImg.src = art.src;
                lightboxImg.alt = art.title;
                lightboxImg.onload = () => { lightboxImg.style.opacity = '1'; };
            }, 150);

            lightboxInfo.querySelector('.lightbox-number').textContent = art.number;
            lightboxInfo.querySelector('h2').textContent = art.title;
            lightboxInfo.querySelector('.lightbox-desc').textContent = art.desc;

            // Download button
            if (dlBtn) { dlBtn.href = art.download || art.src; dlBtn.setAttribute('download', art.title + '.jpg'); }

            updateDots();
        }

        function openLightbox(index) {
            showArt(index);
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            if (isZoomed) toggleZoom();
            lightbox.classList.remove('open');
            document.body.style.overflow = '';
        }

        function toggleZoom() {
            isZoomed = !isZoomed;
            imgWrap.classList.toggle('zoomed', isZoomed);
            if (zoomBtn) zoomBtn.textContent = isZoomed ? '⊖ Unzoom' : '⊕ Zoom';
        }

        // Zoom on image click
        imgWrap.addEventListener('click', toggleZoom);

        // Zoom button
        if (zoomBtn) zoomBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleZoom(); });

        // Share / copy link
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                const url = window.location.href.split('#')[0] + '#artwork-' + (currentIndex + 1);
                navigator.clipboard.writeText(url).then(() => {
                    shareBtn.textContent = '✓ Copied!';
                    shareBtn.classList.add('copied');
                    setTimeout(() => {
                        shareBtn.textContent = '⎘ Copy Link';
                        shareBtn.classList.remove('copied');
                    }, 2000);
                }).catch(() => {
                    shareBtn.textContent = '⎘ Copy Link';
                });
            });
        }

        document.querySelectorAll('.collage-expand').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openLightbox(parseInt(btn.dataset.index, 10));
            });
        });

        document.querySelectorAll('.collage-card').forEach((card, i) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.collage-expand')) return;
                openLightbox(i);
            });
        });

        closeBtn?.addEventListener('click', closeLightbox);
        prevBtn?.addEventListener('click', () => showArt(currentIndex - 1));
        nextBtn?.addEventListener('click', () => showArt(currentIndex + 1));

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        // Swipe support on mobile
        let touchStartX = 0;
        lightbox.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 50) showArt(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showArt(currentIndex - 1);
            if (e.key === 'ArrowRight') showArt(currentIndex + 1);
            if (e.key === 'z' || e.key === 'Z') toggleZoom();
        });
    })();

    // ===== MAGNETIC HOVER ON EXPAND BUTTONS =====
    (function initMagnetic() {
        document.querySelectorAll('.collage-expand').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    })();

})();
