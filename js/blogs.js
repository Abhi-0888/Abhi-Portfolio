// ========================================
// BLOG PAGE — Interactive JS
// Extracted from blogs.html <script>
// ========================================

(function() {
    // ===== CURSOR =====
    var dot = document.getElementById('cursorDot');
    var ring = document.getElementById('cursorRing');
    var mx = window.innerWidth/2, my = window.innerHeight/2;
    var rx = mx, ry = my;
    document.addEventListener('mousemove', function(e) {
        mx = e.clientX; my = e.clientY;
        dot.style.left = mx+'px'; dot.style.top = my+'px';
    });
    (function animRing() {
        rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
        ring.style.left = rx+'px'; ring.style.top = ry+'px';
        requestAnimationFrame(animRing);
    })();
    var hov = 'a,button,.blog-expand-btn,.blog-filter-btn,.blog-search';
    document.addEventListener('mouseover', function(e) {
        if (e.target.closest(hov)) { dot.classList.add('hover'); ring.classList.add('hover'); }
    });
    document.addEventListener('mouseout', function(e) {
        if (e.target.closest(hov)) { dot.classList.remove('hover'); ring.classList.remove('hover'); }
    });

    // ===== NAVBAR =====
    var navbar = document.getElementById('navbar');
    var mBtn = document.getElementById('mobileMenuBtn');
    var navLinks = document.getElementById('navLinks');
    window.addEventListener('scroll', function() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
    if (mBtn) {
        mBtn.addEventListener('click', function() {
            mBtn.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
    }

    // ===== BACK TO TOP =====
    var btt = document.getElementById('backToTop');
    window.addEventListener('scroll', function() {
        btt.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', function() { window.scrollTo({ top:0, behavior:'smooth' }); });

    // ===== CARD REVEAL =====
    var cards = document.querySelectorAll('.blog-card');
    var cardObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
            if (e.isIntersecting) {
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
                cardObserver.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    cards.forEach(function(c) {
        c.style.opacity = '0';
        c.style.transform = 'translateY(30px)';
        c.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        cardObserver.observe(c);
    });
})();

// ===== BLOG DATA (reads from hidden divs) =====
var BLOG_DATA = {
    1: { category:'Quantum',      cls:'quantum',  date:'2024-11-15', read:'8 min read',
         title:"Quantum Entanglement: The Spooky Action Powering Tomorrow's Cryptography",
         body: document.getElementById('blog-1-content').innerHTML },
    2: { category:'Cybersecurity',cls:'cyber',    date:'2024-10-22', read:'6 min read',
         title:'Zero-Trust Architecture: Why "Never Trust, Always Verify" Is the Only Sane Security Model',
         body: document.getElementById('blog-2-content').innerHTML },
    3: { category:'Quantum',      cls:'quantum',  date:'2024-09-08', read:'10 min read',
         title:'Harvest Now, Decrypt Later: How Quantum Computers Will Break RSA and What We Do About It',
         body: document.getElementById('blog-3-content').innerHTML },
    4: { category:'AI + Security',cls:'ai',       date:'2024-08-30', read:'7 min read',
         title:'Autonomous AI Security Agents: Building Self-Healing Defense Systems',
         body: document.getElementById('blog-4-content').innerHTML },
    5: { category:'Quantum Physics',cls:'quantum',date:'2024-07-14', read:'9 min read',
         title:'Quantum Particles: From Superposition to Qubits — The Physics Behind the Computing Revolution',
         body: document.getElementById('blog-5-content').innerHTML },
    6: { category:'Cybersecurity',cls:'cyber',    date:'2024-06-03', read:'7 min read',
         title:'Side-Channel Attacks: When the Algorithm Is Secure but the Hardware Betrays You',
         body: document.getElementById('blog-6-content').innerHTML },
    7: { category:'AI',           cls:'ai',       date:'2024-03-20', read:'6 min read',
         title:"The Rise of AI: How It's Changing Our Everyday Lives",
         body: document.getElementById('blog-7-content').innerHTML },
    8: { category:'Creative',     cls:'creative', date:'2024-01-10', read:'4 min read',
         title:'Finding Creative Inspiration at the Intersection of Art and Technology',
         body: document.getElementById('blog-8-content').innerHTML }
};

var modal     = document.getElementById('blogModal');
var panel     = document.getElementById('modalPanel');
var mcontent  = document.getElementById('modalContent');
var closeBtn  = document.getElementById('modalClose');
var progress  = document.getElementById('readingProgress');

function openBlogModal(id) {
    var p = BLOG_DATA[id];
    if (!p) return;
    mcontent.innerHTML =
        '<span class="modal-category ' + p.cls + '">' + p.category + '</span>' +
        '<h2 class="modal-title" id="modalTitle">' + p.title + '</h2>' +
        '<div class="modal-meta">' +
        '  <span>&#128197; ' + p.date + '</span>' +
        '  <span>&#9201; ' + p.read + '</span>' +
        '</div>' +
        '<div class="modal-body">' + p.body + '</div>';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    panel.scrollTop = 0;
    progress.style.transform = 'scaleX(0)';
}

function closeBlogModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
}

// Reading progress bar inside modal
panel.addEventListener('scroll', function() {
    var scrolled = panel.scrollTop / (panel.scrollHeight - panel.clientHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, scrolled) + ')';
});

closeBtn.addEventListener('click', closeBlogModal);
modal.addEventListener('click', function(e) { if (e.target === modal) closeBlogModal(); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeBlogModal(); });

// Open the modal from each card's "Read Full Article" button
document.querySelectorAll('.blog-expand-btn').forEach(function(btn) {
    var card = btn.closest('.blog-card');
    var id = card ? parseInt(card.id.replace('blog-', ''), 10) : NaN;
    if (!isNaN(id)) btn.addEventListener('click', function() { openBlogModal(id); });
});

// ===== FILTER + SEARCH =====
var filterBtns = document.querySelectorAll('.blog-filter-btn');
var searchInput = document.getElementById('blogSearch');
var noResults = document.getElementById('blogNoResults');
var allCards = document.querySelectorAll('.blog-card[data-category]');
var activeFilter = 'all';

function applyFilter() {
    var query = searchInput.value.trim().toLowerCase();
    var visible = 0;
    allCards.forEach(function(card) {
        var cat = card.dataset.category;
        var text = card.textContent.toLowerCase();
        var catMatch = (activeFilter === 'all') || (cat === activeFilter);
        var textMatch = !query || text.indexOf(query) !== -1;
        if (catMatch && textMatch) {
            card.classList.remove('hidden');
            visible++;
        } else {
            card.classList.add('hidden');
        }
    });
    noResults.classList.toggle('visible', visible === 0);
}

filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
        filterBtns.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        applyFilter();
    });
});

var searchTimer;
searchInput.addEventListener('input', function() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilter, 180);
});
