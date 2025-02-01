// Initialize Typed.js

new Typed('#typewriter', {
    strings: ['Full Stack Developer', 'UI/UX Designer', 'Web Developer', '3D Designer'],
    typeSpeed: 70,
    backSpeed: 50,
    loop: true,
    cursorChar: '|',
});

//for download cv

document.getElementById('openPdfButton').addEventListener('click', function() {
    // Replace 'path/to/your/file.pdf' with the actual path to your PDF file
    window.open('file:///F:/html/Portfolio/cv.pdf', '_blank');
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Active link highlighting
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= sectionTop - 60) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

                                                                      /*My Art Gallery*/


// Intersection Observer for fade-in animation
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '50px'
});

// Observe all model showcases
document.querySelectorAll('.model-showcase').forEach(showcase => {
    observer.observe(showcase);
});
