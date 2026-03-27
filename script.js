/* =====================================================
   WEDDING INVITATION – script.js
   Ahmad & Aisyah | Pangkalan Bun, Kotawaringin Barat
   ===================================================== */

'use strict';

/* ─────────────────────────────────────────────────
   1. LOADING SCREEN
───────────────────────────────────────────────── */
(function initLoading() {
  const screen = document.getElementById('loading-screen');
  const bar    = document.getElementById('loading-bar');
  // Animate bar
  requestAnimationFrame(() => { bar.style.width = '100%'; });
  // Hide after 2.8s
  setTimeout(() => {
    screen.classList.add('fade-out');
    setTimeout(() => screen.remove(), 900);
  }, 2800);
})();

/* ─────────────────────────────────────────────────
   2. URL PARAM – NAMA TAMU
───────────────────────────────────────────────── */
(function setGuestName() {
  const params = new URLSearchParams(window.location.search);
  const name   = params.get('to');
  if (name) {
    document.getElementById('guest-name').textContent =
      decodeURIComponent(name.replace(/\+/g, ' '));
  }
})();

/* ─────────────────────────────────────────────────
   3. PARTICLE CANVAS (cover floating dots)
───────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = H + 20;
      this.r     = Math.random() * 3 + 1;
      this.speed = Math.random() * 0.6 + 0.2;
      this.drift = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.y -= this.speed;
      this.x += this.drift;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,169,110,${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 55; i++) {
    const p = new Particle();
    p.y = Math.random() * H; // spread initial positions
    particles.push(p);
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ─────────────────────────────────────────────────
   4. OPEN INVITATION (Cover → Main)
───────────────────────────────────────────────── */
document.getElementById('open-btn').addEventListener('click', function () {
  const cover   = document.getElementById('cover');
  const main    = document.getElementById('main-content');
  const musicEl = document.getElementById('bg-music');

  // Animate cover out
  cover.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
  cover.style.opacity    = '0';
  cover.style.transform  = 'scale(1.05)';

  setTimeout(() => {
    cover.style.display = 'none';
    main.classList.remove('hidden');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Init AOS
    AOS.init({ duration: 800, once: true, easing: 'ease-out-cubic', offset: 80 });
    // Build gallery
    buildGallery();
    // Load saved RSVP
    renderUcapan();
    // Start countdown
    startCountdown();
    // Autoplay music (may be blocked by browser until user interaction)
    musicEl.volume = 0.45;
    musicEl.play().then(() => {
      document.getElementById('music-btn').classList.add('playing');
    }).catch(() => {/* browser autoplay policy – user can click */ });
  }, 820);
});

/* ─────────────────────────────────────────────────
   5. BACKGROUND MUSIC – play / pause toggle
───────────────────────────────────────────────── */
document.getElementById('music-btn').addEventListener('click', function () {
  const audio = document.getElementById('bg-music');
  if (audio.paused) {
    audio.play();
    this.classList.add('playing');
    document.getElementById('music-icon').className = 'fa-solid fa-pause';
  } else {
    audio.pause();
    this.classList.remove('playing');
    document.getElementById('music-icon').className = 'fa-solid fa-music';
  }
});

/* ─────────────────────────────────────────────────
   6. GALLERY + LIGHTBOX
───────────────────────────────────────────────── */
// Placeholder images using picsum
const GALLERY_IMAGES = [
  { src: 'https://picsum.photos/seed/wedding1/600/600', alt: 'Foto Prewedding 1' },
  { src: 'https://picsum.photos/seed/wedding2/600/600', alt: 'Foto Prewedding 2' },
  { src: 'https://picsum.photos/seed/couple1/600/600',  alt: 'Foto Prewedding 3' },
  { src: 'https://picsum.photos/seed/nature1/600/600',  alt: 'Foto Prewedding 4' },
  { src: 'https://picsum.photos/seed/mosque1/600/600',  alt: 'Foto Prewedding 5' },
  { src: 'https://picsum.photos/seed/garden1/600/600',  alt: 'Foto Prewedding 6' },
];

function buildGallery() {
  const grid = document.getElementById('galeri-grid');
  if (!grid || grid.children.length > 0) return;

  GALLERY_IMAGES.forEach((img, idx) => {
    const item = document.createElement('div');
    item.className = 'galeri-item';
    item.setAttribute('data-aos', 'zoom-in');
    item.setAttribute('data-aos-delay', String(idx * 80));
    item.innerHTML = `
      <img src="${img.src}" alt="${img.alt}" loading="lazy" />
      <div class="galeri-overlay"><i class="fa-solid fa-magnifying-glass-plus"></i></div>
    `;
    item.addEventListener('click', () => openLightbox(img.src, img.alt));
    grid.appendChild(item);
  });
}

function openLightbox(src, alt) {
  const lb  = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  img.src = src;
  img.alt = alt;
  lb.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox').addEventListener('click', function (e) {
  if (e.target === this) closeLightbox();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
  document.body.style.overflow = '';
}

/* ─────────────────────────────────────────────────
   7. COUNTDOWN TIMER
───────────────────────────────────────────────── */
function startCountdown() {
  // Wedding date: 12 July 2025 08:00 WITA (UTC+8)
  const target = new Date('2025-07-12T08:00:00+08:00').getTime();

  function update() {
    const now  = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      document.getElementById('cd-days').textContent    = '00';
      document.getElementById('cd-hours').textContent   = '00';
      document.getElementById('cd-minutes').textContent = '00';
      document.getElementById('cd-seconds').textContent = '00';
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);

    document.getElementById('cd-days').textContent    = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent   = String(h).padStart(2, '0');
    document.getElementById('cd-minutes').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-seconds').textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* ─────────────────────────────────────────────────
   8. RSVP & UCAPAN – localStorage
───────────────────────────────────────────────── */
const STORAGE_KEY = 'wedding_ucapan_v1';

function getUcapan() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}

function saveUcapan(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderUcapan() {
  const list = getUcapan();
  const el   = document.getElementById('ucapan-list');
  if (!el) return;

  if (list.length === 0) {
    el.innerHTML = `<p class="ucapan-empty">Belum ada ucapan. Jadilah yang pertama! 🤍</p>`;
    return;
  }

  el.innerHTML = list.slice().reverse().map(item => `
    <div class="ucapan-item">
      <span class="ucapan-name">
        <i class="fa-regular fa-user" style="color:var(--sage);margin-right:6px"></i>
        ${escHtml(item.name)}
      </span>
      <span class="ucapan-status">${item.attend === 'hadir' ? '✅ Hadir' : '🙏 Belum Bisa Hadir'}</span>
      <p class="ucapan-msg">${escHtml(item.message)}</p>
    </div>
  `).join('');
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

document.getElementById('rsvp-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const name    = document.getElementById('rsvp-name').value.trim();
  const attend  = document.getElementById('rsvp-attend').value;
  const message = document.getElementById('rsvp-msg').value.trim();

  if (!name || !message) return;

  const list = getUcapan();
  list.push({ name, attend, message, ts: Date.now() });
  saveUcapan(list);
  renderUcapan();

  // Reset
  this.reset();

  // Scroll to ucapan
  document.getElementById('ucapan-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ─────────────────────────────────────────────────
   9. SMOOTH SCROLL for any internal anchor links
───────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});
