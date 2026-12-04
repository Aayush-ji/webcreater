// === LOADER ===
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => loader.classList.add('done'), 1800);
  }
});

// === CUSTOM CURSOR ===
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
const hasFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

if (!hasFinePointer || !dot || !ring) {
  document.body.classList.add('no-custom-cursor');
  if (dot) dot.style.display = 'none';
  if (ring) ring.style.display = 'none';
} else {
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  const setPos = (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  };

  window.addEventListener('pointermove', setPos, { passive: true });
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  });

  (function animCursor() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
    requestAnimationFrame(animCursor);
  })();

  function bindCursorHover(root = document) {
    const targets = root.querySelectorAll(
      'a,button,.svc-cell,.gallery-item,.social-btn,.time-pill,.treat-card,.contact-card,.snav-card,.feat-item,.g-item,.btn-glow,.nav-cta,input,select,textarea'
    );
    targets.forEach((el) => {
      if (el.__cursorBound) return;
      el.__cursorBound = true;
      el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  bindCursorHover();
  window.__bindCursorHover = bindCursorHover;
}

// === NAV & BACK-TO-TOP SCROLL ===
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY || window.pageYOffset || 0;
    const nav = document.getElementById('nav');
    const btt = document.getElementById('btt');
    if (nav) nav.classList.toggle('scrolled', y > 60);
    if (btt) btt.classList.toggle('show', y > 500);
  },
  { passive: true }
);

// === MOBILE MENU ===
function toggleMenu() {
  const menu = document.getElementById('navMenu');
  const burger = document.getElementById('hamburger');
  if (menu) menu.classList.toggle('open');
  if (burger) burger.classList.toggle('active');
}

function closeMenu() {
  const menu = document.getElementById('navMenu');
  const burger = document.getElementById('hamburger');
  if (menu) menu.classList.remove('open');
  if (burger) burger.classList.remove('active');
}

// === SMOOTH SCROLL ===
function smoothTo(sel) {
  const target = document.querySelector(sel);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// === SCROLL REVEAL ===
const obs = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('vis');
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.r').forEach((el) => obs.observe(el));

document.querySelectorAll('[data-service]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const s = btn.getAttribute('data-service');
    if (!s) return;
    const sel = document.getElementById('bService');
    if (sel) {
      sel.value = s;
      smoothTo('#booking');
    } else {
      window.location.href = `${window.__ROOT__ || ''}index.html?service=${encodeURIComponent(s)}#booking`;
    }
  });
});

// === COUNTER ANIMATION ===
const counterObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count || 0);
      let current = 0;
      const steps = 50;
      const increment = target / steps;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = `${Math.floor(current).toLocaleString()}+`;
      }, 24);
      counterObs.unobserve(el);
    });
  },
  { threshold: 0.4 }
);
document.querySelectorAll('[data-count]').forEach((el) => counterObs.observe(el));

// === TIME SLOT & BOOKING CONCIERGE ===
let chosenTime = '';

function setBookingMessage(msg) {
  const errEl = document.getElementById('bookingError');
  if (!errEl) return;
  errEl.textContent = msg || '';
  errEl.classList.toggle('show', Boolean(msg));
}

function pickTime(el) {
  if (!el || el.disabled || el.classList.contains('disabled')) return;
  document.querySelectorAll('#timeGrid .time-pill').forEach((p) => {
    p.classList.remove('active');
    p.setAttribute('aria-pressed', 'false');
  });
  el.classList.add('active');
  el.setAttribute('aria-pressed', 'true');
  chosenTime = (el.dataset.time || el.textContent || '').trim();
  setBookingMessage('');
}

function bookService(name) {
  const sel = document.getElementById('bService');
  if (sel) sel.value = name;
  smoothTo('#booking');
}

const bDate = document.getElementById('bDate');
if (bDate) {
  bDate.setAttribute('min', new Date().toISOString().split('T')[0]);
}

function closeModal() {
  const m = document.getElementById('modal');
  if (m) m.classList.remove('open');
}

function generateBookingRef() {
  return `SKH-${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

function handleBooking(e) {
  if (e) e.preventDefault();

  const nameEl = document.getElementById('bName');
  const phoneEl = document.getElementById('bPhone');
  const emailEl = document.getElementById('bEmail');
  const svcEl = document.getElementById('bService');
  const dateEl = document.getElementById('bDate');
  const notesEl = document.getElementById('bNotes');

  const name = (nameEl?.value || '').trim();
  const phone = (phoneEl?.value || '').trim();
  const email = (emailEl?.value || '').trim();
  const svc = (svcEl?.value || '').trim();
  const date = (dateEl?.value || '').trim();
  const notes = (notesEl?.value || '').trim();

  if (!name) {
    setBookingMessage('Please enter your full name.');
    nameEl?.focus();
    return false;
  }
  if (phone.replace(/\D/g, '').length < 10) {
    setBookingMessage('Please enter a valid 10-digit phone number.');
    phoneEl?.focus();
    return false;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setBookingMessage('Please enter a valid email address.');
    emailEl?.focus();
    return false;
  }
  if (!svc) {
    setBookingMessage('Please select a service.');
    svcEl?.focus();
    return false;
  }
  if (!date) {
    setBookingMessage('Please choose your preferred date.');
    dateEl?.focus();
    return false;
  }
  if (!chosenTime) {
    setBookingMessage('Please select an available time slot.');
    return false;
  }

  setBookingMessage('');
  const refCode = generateBookingRef();
  const prettyDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const modalMsg = document.getElementById('modalMsg');
  if (modalMsg) {
    modalMsg.innerHTML =
      `Reference <strong>${refCode}</strong><br><br>` +
      `Thank you, <strong>${name}</strong>. Your request for <strong>${svc}</strong> on ` +
      `<strong>${prettyDate}</strong> at <strong>${chosenTime}</strong> is recorded.<br>` +
      `<span style="display:block;margin-top:8px;font-size:0.82rem;opacity:0.8;">` +
      `Our studio concierge will reach out to <strong>${phone}</strong> or <strong>${email}</strong> to confirm.` +
      (notes ? `<br>Notes: <em>${notes}</em>` : '') +
      `</span>`;
  }

  const modal = document.getElementById('modal');
  if (modal) modal.classList.add('open');

  const form = document.getElementById('bookingForm');
  if (form) form.reset();
  document.querySelectorAll('#timeGrid .time-pill').forEach((p) => {
    p.classList.remove('active');
    p.setAttribute('aria-pressed', 'false');
  });
  chosenTime = '';

  return false;
}

// === PREFILL SERVICE FROM QUERY ===
(function () {
  const params = new URLSearchParams(window.location.search);
  const s = params.get('service');
  if (!s) return;
  const sel = document.getElementById('bService');
  if (!sel) return;

  [...sel.options].forEach((o) => {
    if (o.value.toLowerCase().includes(s.toLowerCase())) sel.value = o.value;
  });

  if (!sel.value) {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s;
    opt.selected = true;
    sel.appendChild(opt);
  }

  setTimeout(() => smoothTo('#booking'), 500);
})();

// === ACTIVE NAV LINK ===
(function () {
  const path = window.location.pathname.replace(/\\/g, '/').toLowerCase();
  document.querySelectorAll('.nav-menu a[data-page]').forEach((a) => {
    const p = a.getAttribute('data-page');
    if (p && path.endsWith(p.toLowerCase())) a.classList.add('active');
  });
})();

// === 3D TILT CARDS ===
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  if (reduce || coarse) return;

  const sel = '.svc-cell,.treat-card,.testi-card,.contact-card,.snav-card,.feat-item';

  function bindTilt(root = document) {
    root.querySelectorAll(sel).forEach((card) => {
      if (card.__tiltBound) return;
      card.__tiltBound = true;
      let raf = null;

      const onMove = (e) => {
        const r = card.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        const rx = ((0.5 - y) * 8).toFixed(2);
        const ry = ((x - 0.5) * 10).toFixed(2);

        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);

        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        });
      };

      const onLeave = () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      };

      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    });
  }

  bindTilt();
  window.__bindTilt = bindTilt;
})();

// === HERO 3D PARALLAX ===
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  if (reduce || coarse) return;

  const hero = document.querySelector('.hero, .page-hero');
  const content = document.querySelector('.hero-content, .page-hero-content');
  if (!hero || !content) return;

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  const shapes = hero.querySelectorAll('.shape3d');

  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
  });

  hero.addEventListener('mouseleave', () => {
    tx = 0;
    ty = 0;
  });

  (function anim() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    content.style.transform = `perspective(1200px) rotateX(${(-cy * 4).toFixed(2)}deg) rotateY(${(cx * 4).toFixed(2)}deg)`;
    shapes.forEach((s, i) => {
      const d = (i + 1) * 7;
      const rot = s.dataset.rot ? parseFloat(s.dataset.rot) : 0;
      s.style.transform = `translate3d(${(-cx * d).toFixed(2)}px, ${(-cy * d).toFixed(2)}px, 0) rotate(${rot}deg)`;
    });
    requestAnimationFrame(anim);
  })();
})();

// === MAGNETIC BUTTONS ===
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  if (reduce || coarse) return;

  document.querySelectorAll('.btn-glow, .nav-cta, .wa-float, .btt').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${(x * 0.14).toFixed(1)}px, ${(y * 0.14).toFixed(1)}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

window.toggleMenu = toggleMenu;
window.closeMenu = closeMenu;
window.smoothTo = smoothTo;
window.pickTime = pickTime;
window.bookService = bookService;
window.closeModal = closeModal;
window.handleBooking = handleBooking;
