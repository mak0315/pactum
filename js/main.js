/* ═══════════════════════════════════════════════════════════
   PACTUM ESCROW — main.js
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Helpers ─────────────────────────────────────── */
const qs  = (s, el=document) => el.querySelector(s);
const qsa = (s, el=document) => [...el.querySelectorAll(s)];

/* ── Nav scroll behaviour ─────────────────────────── */
function initNav() {
  const nav = qs('#nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('stuck', window.scrollY > 30);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active link highlight
  const links = qsa('.nav-links a[href^="#"], .nav-links a[href*="index.html#"]');
  const sections = qsa('section[id]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const href = a.getAttribute('href') || '';
        a.classList.toggle('active', href.includes(e.target.id));
      });
    });
  }, { threshold: 0.35 });
  sections.forEach(s => io.observe(s));
}

/* ── Mobile drawer ────────────────────────────────── */
function initDrawer() {
  const burger = qs('#burger');
  const drawer = qs('#drawer');
  const close  = qs('#drawerClose');
  if (!burger || !drawer) return;

  const open  = () => { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; burger.classList.add('open'); };
  const shut  = () => { drawer.classList.remove('open'); document.body.style.overflow = ''; burger.classList.remove('open'); };

  burger.addEventListener('click', () => drawer.classList.contains('open') ? shut() : open());
  close?.addEventListener('click', shut);
  qsa('a', drawer).forEach(a => a.addEventListener('click', shut));
}

/* ── Scroll reveal ────────────────────────────────── */
function initReveal() {
  const targets = qsa('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });
  targets.forEach(t => io.observe(t));
}

/* ── Counter animation ────────────────────────────── */
function animateCount(el, target, duration = 1800) {
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const isFloat = String(target).includes('.');
  const decimals = isFloat ? (String(target).split('.')[1] || '').length : 0;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
    const val = target * eased;
    el.textContent = prefix + (isFloat ? val.toFixed(decimals) : Math.floor(val)) + suffix;
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = prefix + (isFloat ? target.toFixed(decimals) : target) + suffix;
  };
  requestAnimationFrame(tick);
}

function initCounters() {
  const els = qsa('[data-count]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      animateCount(el, target);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
}

/* ── Progress bars ────────────────────────────────── */
function initBars() {
  const bars = qsa('.bar-anim');
  if (!bars.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('go');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  bars.forEach(b => io.observe(b));
}

/* ── Escrow widget progress bar ───────────────────── */
function initWidget() {
  const fill = qs('.ew-bar-fill');
  if (!fill) return;
  // Animate to 68% on load, then pulse between 60-80
  setTimeout(() => { fill.style.width = '68%'; }, 800);
}

/* ── FAQ accordion ────────────────────────────────── */
function initFAQ() {
  qsa('.faq-item').forEach(item => {
    const trigger = qs('.faq-trigger', item);
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      qsa('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ── Typewriter ───────────────────────────────────── */
function initTypewriter() {
  const el = qs('#typewriter');
  if (!el) return;
  const words  = ['Buyers.', 'Sellers.', 'Freelancers.', 'Businesses.', 'Pakistan.'];
  let wi = 0, ci = 0, del = false;

  const tick = () => {
    const word = words[wi];
    if (!del) {
      ci++;
      el.textContent = word.slice(0, ci);
      if (ci === word.length) { del = true; setTimeout(tick, 2200); return; }
    } else {
      ci--;
      el.textContent = word.slice(0, ci);
      if (ci === 0) { del = false; wi = (wi + 1) % words.length; }
    }
    setTimeout(tick, del ? 55 : 95);
  };
  tick();
}

/* ── Smooth scroll for anchor links ──────────────── */
function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── Contact/Waitlist forms ───────────────────────── */
function initForms() {
  qsa('form[data-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = qs('[type=submit]', form);
      const orig = btn.innerHTML;
      btn.innerHTML = '✓ &nbsp;Sent!';
      btn.style.background = 'linear-gradient(135deg, #2DBF8A, #1A8F60)';
      btn.style.color = '#fff';
      btn.disabled = true;
      showToast('Your message was sent successfully!');
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.style.background = '';
        btn.style.color = '';
        btn.disabled = false;
        form.reset();
      }, 4000);
    });
  });
}

function showToast(msg) {
  const toast = qs('#toast');
  if (!toast) return;
  toast.querySelector('.toast-msg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4500);
}

/* ── Parallax hero element ───────────────────────── */
function initParallax() {
  const card = qs('.escrow-widget');
  if (!card || window.matchMedia('(max-width: 768px)').matches) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        card.style.transform = `translateY(${y * 0.06}px)`;
      }
      ticking = false;
    });
  }, { passive: true });
}

/* ── Roadmap cards entrance ─────────────────────── */
function initRoadmap() {
  const cards = qsa('.roadmap-card');
  if (!cards.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = 1;
        e.target.style.transform = 'translateY(0)';
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  cards.forEach((c, i) => {
    c.style.opacity = 0;
    c.style.transform = 'translateY(20px)';
    c.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s, border-color 0.28s ease`;
    io.observe(c);
  });
}

/* ── Cursor glow (desktop only) ──────────────────── */
function initCursorGlow() {
  if (window.matchMedia('(max-width: 768px)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  glow.style.cssText = `
    position: fixed; width: 320px; height: 320px;
    border-radius: 50%; pointer-events: none; z-index: 0;
    background: radial-gradient(circle, rgba(200,168,75,0.05) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: opacity 0.5s ease;
    opacity: 0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    glow.style.opacity = 1;
    glow.style.left = `${mx + window.scrollX}px`;
    glow.style.top  = `${my + window.scrollY}px`;
  });
  document.addEventListener('mouseleave', () => { glow.style.opacity = 0; });
}

/* ── Init all ────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initDrawer();
  initReveal();
  initCounters();
  initBars();
  initWidget();
  initFAQ();
  initTypewriter();
  initSmoothScroll();
  initForms();
  initParallax();
  initRoadmap();
  initCursorGlow();
});
