/* ═══════════════════════════════════════════════════════════════
   SCRIPT.JS — Particle canvas, IntersectionObserver reveals,
   navbar scroll, counter animation, mobile menu
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  /* ─────────────────────────────────────────────────────────────
     1. PARTICLE NETWORK CANVAS
     ───────────────────────────────────────────────────────────── */
  const canvas  = document.getElementById('bg-canvas');
  const ctx     = canvas.getContext('2d');
  let particles = [];
  let animId;
  const PARTICLE_COUNT = Math.min(Math.floor(window.innerWidth / 18), 80);
  const CONNECT_DIST   = 140;
  const ACCENT         = { r: 0, g: 243, b: 207 };

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() {
      this.x  = Math.random() * canvas.width;
      this.y  = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.r  = Math.random() * 1.8 + 0.5;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT.r},${ACCENT.g},${ACCENT.b},0.5)`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const alpha = (1 - dist / CONNECT_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${ACCENT.r},${ACCENT.g},${ACCENT.b},${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    animId = requestAnimationFrame(animate);
  }

  // Pause canvas when tab is hidden for performance
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animId = requestAnimationFrame(animate);
    }
  });

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  resize();
  initParticles();
  animate();

  /* ─────────────────────────────────────────────────────────────
     2. NAVBAR SCROLL EFFECT
     ───────────────────────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    navbar.classList.toggle('nav--scrolled', scrollY > 60);
    lastScroll = scrollY;
  }, { passive: true });

  /* ─────────────────────────────────────────────────────────────
     3. MOBILE MENU TOGGLE
     ───────────────────────────────────────────────────────────── */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.querySelector('.nav__links');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('nav__links--open');
    navToggle.classList.toggle('nav__toggle--active');
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('nav__links--open');
      navToggle.classList.remove('nav__toggle--active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ─────────────────────────────────────────────────────────────
     4. INTERSECTION OBSERVER — Scroll Reveal
     ───────────────────────────────────────────────────────────── */
  const revealElements  = document.querySelectorAll('.reveal');
  const staggerElements = document.querySelectorAll('.reveal-stagger');

  const observerOpts = {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px',
  };

  // Simple reveal
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal--visible');
        obs.unobserve(entry.target);
      }
    });
  }, observerOpts);

  revealElements.forEach(el => revealObserver.observe(el));

  // Staggered reveal — siblings get incremental delay
  const staggerObserver = new IntersectionObserver((entries, obs) => {
    // Group entries by parent so we can compute stagger index
    const parentMap = new Map();
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const parent = entry.target.parentElement;
      if (!parentMap.has(parent)) parentMap.set(parent, []);
      parentMap.get(parent).push(entry.target);
    });

    parentMap.forEach(children => {
      children.forEach((child, i) => {
        child.style.transitionDelay = `${i * 100}ms`;
        child.classList.add('reveal-stagger--visible');
        obs.unobserve(child);
      });
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });

  staggerElements.forEach(el => staggerObserver.observe(el));

  /* ─────────────────────────────────────────────────────────────
     5. COUNTER ANIMATION
     ───────────────────────────────────────────────────────────── */
  const counters = document.querySelectorAll('[data-count]');

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const end   = parseInt(el.dataset.count, 10);
      const dur   = 1600; // ms
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / dur, 1);
        // Ease out quart
        const ease = 1 - Math.pow(1 - progress, 4);
        el.textContent = Math.round(ease * end);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  /* ─────────────────────────────────────────────────────────────
     6. ACTIVE NAV LINK HIGHLIGHT
     ───────────────────────────────────────────────────────────── */
  const sections = document.querySelectorAll('.section, .hero');
  const allNavLinks = document.querySelectorAll('.nav__link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        allNavLinks.forEach(link => {
          link.classList.toggle('nav__link--active',
            link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

})();
