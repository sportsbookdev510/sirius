/**
 * The Dogestar — $SIRIUS
 * Vanilla JS interactions & animations
 */

(function () {
  'use strict';

  /* ── State ── */
  const state = {
    mouseX: 0,
    mouseY: 0,
    parallaxX: 0,
    parallaxY: 0,
    isTouch: false,
    isReducedMotion: false,
    tabVisible: true,
    rafId: null,
    starfieldStars: [],
    resizeTimer: null
  };

  /* ── DOM Ready ── */
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    state.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    state.isReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    initPageLoad();
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initStarfield();
    initScrollReveal();
    initParallax();
    initMouseGlow();
    initCustomCursor();
    initMagneticButtons();
    initLightbox();
    initShootingStars();
    initCommunityParticles();
    initFinalCTAGlow();
    initVisibilityPause();

    if (!state.isReducedMotion) {
      requestAnimationFrame(parallaxLoop);
    }
  }

  /* ============================================================
     PAGE LOAD
     ============================================================ */

  function initPageLoad() {
    const loader = document.querySelector('.page-loader');

    window.addEventListener('load', () => {
      setTimeout(() => {
        document.body.classList.add('loaded');
        if (loader) loader.classList.add('hidden');
      }, 300);
    });

    // Fallback if load already fired
    if (document.readyState === 'complete') {
      document.body.classList.add('loaded');
      if (loader) loader.classList.add('hidden');
    }
  }

  /* ============================================================
     NAVBAR
     ============================================================ */

  function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     MOBILE MENU
     ============================================================ */

  function initMobileMenu() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.classList.toggle('active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ============================================================
     SMOOTH SCROLL
     ============================================================ */

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top,
          behavior: state.isReducedMotion ? 'auto' : 'smooth'
        });
      });
    });
  }

  /* ============================================================
     STARFIELD
     ============================================================ */

  function initStarfield() {
    const canvas = document.getElementById('starfieldCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;

    function getStarCount() {
      if (window.innerWidth < 430) return 60;
      if (window.innerWidth < 768) return 90;
      return 130;
    }

    function createStars() {
      const count = getStarCount();
      state.starfieldStars = [];

      for (let i = 0; i < count; i++) {
        const category = Math.random();
        let size, opacity, twinkleSpeed;

        if (category < 0.6) {
          size = Math.random() * 1.2 + 0.3;
          opacity = Math.random() * 0.5 + 0.2;
          twinkleSpeed = Math.random() * 3 + 2;
        } else if (category < 0.9) {
          size = Math.random() * 1.8 + 1;
          opacity = Math.random() * 0.4 + 0.4;
          twinkleSpeed = Math.random() * 2 + 1.5;
        } else {
          size = Math.random() * 2.5 + 1.5;
          opacity = Math.random() * 0.3 + 0.6;
          twinkleSpeed = Math.random() * 2 + 1;
        }

        state.starfieldStars.push({
          x: Math.random(),
          y: Math.random(),
          size,
          baseOpacity: opacity,
          opacity,
          twinkleSpeed,
          twinkleOffset: Math.random() * Math.PI * 2,
          parallaxFactor: size < 1 ? 0.02 : size < 2 ? 0.04 : 0.06,
          color: Math.random() > 0.7
            ? (Math.random() > 0.5 ? '#f0b429' : '#a8d4ff')
            : '#ffffff'
        });
      }
    }

    function resize() {
      const hero = document.getElementById('hero');
      width = hero ? hero.offsetWidth : window.innerWidth;
      height = hero ? hero.offsetHeight : window.innerHeight;
      canvas.width = width * devicePixelRatio;
      canvas.height = height * devicePixelRatio;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      createStars();
    }

    let time = 0;

    function draw() {
      if (!state.tabVisible) {
        state.rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      time += 0.016;

      const px = state.parallaxX;
      const py = state.parallaxY;

      state.starfieldStars.forEach(star => {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.3 + 0.7;
        star.opacity = star.baseOpacity * twinkle;

        // Cursor proximity brighten
        if (!state.isTouch && state.mouseX && state.mouseY) {
          const sx = star.x * width + px * star.parallaxFactor * 100;
          const sy = star.y * height + py * star.parallaxFactor * 100;
          const dist = Math.hypot(state.mouseX - sx, state.mouseY - sy);
          if (dist < 80) {
            star.opacity = Math.min(1, star.opacity + (1 - dist / 80) * 0.5);
          }
        }

        const x = star.x * width + px * star.parallaxFactor * 100;
        const y = star.y * height + py * star.parallaxFactor * 100;

        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = star.opacity;
        ctx.fill();

        // Glow for bright stars
        if (star.size > 2) {
          ctx.beginPath();
          ctx.arc(x, y, star.size * 3, 0, Math.PI * 2);
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, star.size * 3);
          gradient.addColorStop(
            0,
            star.color === '#f0b429'
              ? 'rgba(240,180,41,0.35)'
              : star.color === '#a8d4ff'
                ? 'rgba(168,212,255,0.3)'
                : 'rgba(255,255,255,0.15)'
          );
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.globalAlpha = star.opacity * 0.5;
          ctx.fill();
        }
      });

      ctx.globalAlpha = 1;
      state.rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener('resize', () => {
      clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(resize, 200);
    }, { passive: true });
  }

  /* ============================================================
     SCROLL REVEAL
     ============================================================ */

  function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    if (!elements.length) return;

    if (state.isReducedMotion) {
      elements.forEach(el => el.classList.add('revealed'));
      document.querySelectorAll('.lore-step').forEach(el => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');

            // Lore step index animation
            const loreStep = entry.target.closest('.lore-step');
            if (loreStep) loreStep.classList.add('revealed');

            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(el => observer.observe(el));

    // Also observe lore steps for index animation
    document.querySelectorAll('.lore-step').forEach(step => {
      observer.observe(step);
    });
  }

  /* ============================================================
     PARALLAX
     ============================================================ */

  function initParallax() {
    if (state.isTouch || state.isReducedMotion) return;

    document.addEventListener('mousemove', (e) => {
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;

      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      state.parallaxX = (e.clientX - centerX) / centerX;
      state.parallaxY = (e.clientY - centerY) / centerY;
    }, { passive: true });
  }

  function parallaxLoop() {
    if (!state.isTouch && !state.isReducedMotion) {
      const heroVisual = document.getElementById('heroVisual');
      const heroGlow = document.querySelector('.hero-glow');
      const heroHeadline = document.querySelector('.hero-headline');
      const aurora = document.querySelector('.hero-aurora');

      const moveX = state.parallaxX * 22;
      const moveY = state.parallaxY * 18;

      if (heroVisual) {
        heroVisual.style.transform = `translate(calc(-50% + ${moveX * 0.55}px), calc(-50% + ${moveY * 0.55}px))`;
      }
      if (heroGlow) {
        heroGlow.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;
      }
      if (heroHeadline) {
        heroHeadline.style.transform = `translate(${moveX * -0.2}px, ${moveY * -0.2}px)`;
      }
      if (aurora) {
        aurora.style.transform = `translate(${moveX * -0.35}px, ${moveY * -0.25}px)`;
      }
    }

    state.rafId = requestAnimationFrame(parallaxLoop);
  }

  /* ============================================================
     MOUSE GLOW
     ============================================================ */

  function initMouseGlow() {
    const glow = document.querySelector('.mouse-glow');
    if (!glow || state.isTouch || state.isReducedMotion) return;

    document.body.classList.add('custom-cursor');

    let glowX = 0, glowY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    function updateGlow() {
      glowX += (targetX - glowX) * 0.08;
      glowY += (targetY - glowY) * 0.08;
      glow.style.left = glowX + 'px';
      glow.style.top = glowY + 'px';
      requestAnimationFrame(updateGlow);
    }

    updateGlow();
  }

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */

  function initCustomCursor() {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring || state.isTouch || state.isReducedMotion) {
      document.body.classList.add('no-custom-cursor');
      return;
    }

    let dotX = 0, dotY = 0, ringX = 0, ringY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    function updateCursor() {
      dotX = targetX;
      dotY = targetY;
      ringX += (targetX - ringX) * 0.12;
      ringY += (targetY - ringY) * 0.12;

      dot.style.left = dotX + 'px';
      dot.style.top = dotY + 'px';
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';

      requestAnimationFrame(updateCursor);
    }

    updateCursor();

    // Expand ring on interactive elements
    const interactives = document.querySelectorAll('a, button, .btn, .proof-card');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover-btn'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover-btn'));
    });
  }

  /* ============================================================
     MAGNETIC BUTTONS
     ============================================================ */

  function initMagneticButtons() {
    if (state.isTouch || state.isReducedMotion) return;

    document.querySelectorAll('.btn-magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ============================================================
     LIGHTBOX
     ============================================================ */

  function initLightbox() {
    const card = document.getElementById('proofCard');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const closeBtn = document.getElementById('lightboxClose');
    const backdrop = document.getElementById('lightboxBackdrop');

    if (!card || !lightbox) return;

    const proofImg = card.querySelector('.proof-image');
    if (!proofImg) return;

    function openLightbox() {
      lightboxImage.src = proofImg.src;
      lightboxImage.alt = proofImg.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      card.focus();
    }

    card.addEventListener('click', openLightbox);
    closeBtn.addEventListener('click', closeLightbox);
    backdrop.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  /* ============================================================
     SHOOTING STARS
     ============================================================ */

  function initShootingStars() {
    if (state.isReducedMotion) return;

    const hero = document.getElementById('hero');
    if (!hero) return;

    function spawnShootingStar() {
      if (!state.tabVisible) {
        scheduleNext();
        return;
      }

      const star = document.createElement('div');
      star.className = 'shooting-star';
      star.style.top = Math.random() * 50 + 10 + '%';
      star.style.left = Math.random() * 40 + 50 + '%';
      hero.appendChild(star);

      star.addEventListener('animationend', () => star.remove());
      scheduleNext();
    }

    function scheduleNext() {
      const delay = Math.random() * 8000 + 4000;
      setTimeout(spawnShootingStar, delay);
    }

    scheduleNext();
  }

  /* ============================================================
     COMMUNITY PARTICLES
     ============================================================ */

  function initCommunityParticles() {
    const container = document.getElementById('communityParticles');
    if (!container || state.isReducedMotion) return;

    const count = window.innerWidth < 768 ? 8 : 16;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'community-particle';

      const size = Math.random() * 4 + 2;
      particle.style.width = size + 'px';
      particle.style.height = size + 'px';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 8 + 's';
      particle.style.animationDuration = Math.random() * 6 + 6 + 's';

      if (Math.random() > 0.7) {
        particle.style.background = Math.random() > 0.5 ? '#f0b429' : '#a8d4ff';
      }

      container.appendChild(particle);
    }
  }

  /* ============================================================
     FINAL CTA GLOW
     ============================================================ */

  function initFinalCTAGlow() {
    const section = document.getElementById('finalCta');
    const star = document.getElementById('finalStar');
    if (!section || !star) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const ratio = entry.intersectionRatio;
          star.classList.toggle('intense', ratio > 0.3);
          star.style.opacity = Math.min(1, 0.2 + ratio * 0.8);
        });
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.5, 0.7, 1] }
    );

    observer.observe(section);
  }

  /* ============================================================
     VISIBILITY PAUSE
     ============================================================ */

  function initVisibilityPause() {
    document.addEventListener('visibilitychange', () => {
      state.tabVisible = !document.hidden;
    });
  }

})();
