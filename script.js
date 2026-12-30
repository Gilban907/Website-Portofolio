/**
 * ============================================================================
 * SCRIPT.JS — PORTOFOLIO FAQIHUDIN GHILBANI AKHMAD
 * Vanilla JavaScript — tanpa framework / library eksternal.
 * Fitur:
 * 1. Navbar scroll effect + scroll progress bar + tombol kembali ke atas
 * 2. Mobile hamburger menu (aksesibel, focus friendly)
 * 3. Smooth scroll dengan offset navbar
 * 4. Active link highlighting sesuai posisi scroll
 * 5. Scroll reveal dengan stagger (IntersectionObserver)
 * 6. Animasi angka statistik (count-up)
 * 7. Form kontak terhubung otomatis ke WhatsApp
 * 8. Modal pratinjau project AI (lazy iframe)
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initNavbarScroll();
  initMobileMenu();
  initSmoothScroll();
  initActiveNavOnScroll();
  initScrollReveal(reduceMotion);
  initCounters(reduceMotion);
  initWhatsAppForm();
  initProjectPreviewModal();
});

/* ----------------------------------------------------------------------------
 * 1. NAVBAR SCROLL, PROGRESS BAR & BACK TO TOP
 * ---------------------------------------------------------------------------- */
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scroll-progress-bar');
  const toTop = document.getElementById('to-top');

  let ticking = false;

  const onScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 16);
    }
    if (progressBar) {
      const ratio = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }
    if (toTop) {
      toTop.classList.toggle('is-visible', scrollY > 520);
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', () => {
      const behavior = document.documentElement.style.scrollBehavior === 'auto' ? 'auto' : 'smooth';
      window.scrollTo({ top: 0, behavior });
    });
  }

  onScroll();
}

/* ----------------------------------------------------------------------------
 * 2. MOBILE HAMBURGER MENU
 * ---------------------------------------------------------------------------- */
function initMobileMenu() {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link, .nav-cta');

  if (!hamburgerBtn || !navMenu) return;

  const setMenu = (open) => {
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    hamburgerBtn.classList.toggle('is-active', open);
    navMenu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  const closeMenu = () => setMenu(false);

  hamburgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.contains('is-open');
    setMenu(!isOpen);
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      hamburgerBtn.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (
      navMenu.classList.contains('is-open') &&
      !navMenu.contains(e.target) &&
      !hamburgerBtn.contains(e.target)
    ) {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 920 && navMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ----------------------------------------------------------------------------
 * 3. SMOOTH SCROLL DENGAN OFFSET NAVBAR
 * ---------------------------------------------------------------------------- */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      e.preventDefault();
      const navbar = document.getElementById('navbar');
      const navHeight = navbar ? navbar.offsetHeight : 72;
      const top = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight + 1;

      window.scrollTo({ top, behavior: 'smooth' });

      if (history.replaceState) {
        history.replaceState(null, '', targetId);
      }
    });
  });
}

/* ----------------------------------------------------------------------------
 * 4. ACTIVE LINK HIGHLIGHTING
 * ---------------------------------------------------------------------------- */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  if (sections.length === 0 || navLinks.length === 0) return;

  const update = () => {
    const navbar = document.getElementById('navbar');
    const offset = (navbar ? navbar.offsetHeight : 72) + 120;
    const scrollY = window.pageYOffset;
    let currentId = '';

    sections.forEach((section) => {
      if (scrollY >= section.offsetTop - offset) {
        currentId = section.getAttribute('id');
      }
    });

    if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      const last = sections[sections.length - 1];
      if (last) currentId = last.getAttribute('id');
    }

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        update();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  update();
}

/* ----------------------------------------------------------------------------
 * 5. SCROLL REVEAL + STAGGER
 * ---------------------------------------------------------------------------- */
function initScrollReveal(reduceMotion) {
  const selectors = [
    '.section-head',
    '.about-figure',
    '.about-body',
    '.project-card',
    '.ai-band',
    '.timeline-item',
    '.contact-info',
    '.contact-form-card',
    '.ai-hero-content',
    '.ai-hero-index',
    '.ai-card',
    '.ai-note'
  ];

  const targets = [];
  selectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => targets.push(el));
  });

  if (targets.length === 0) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  targets.forEach((el) => el.classList.add('reveal'));

  // Stagger siblings (kartu project, kartu AI, timeline)
  const groups = new Map();
  targets.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(el);
  });
  groups.forEach((children) => {
    children.forEach((el, index) => {
      const delay = Math.min(index, 5) * 70;
      el.style.setProperty('--reveal-delay', `${delay}ms`);
    });
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.08
  });

  targets.forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------------------
 * 6. COUNT-UP ANGKA STATISTIK
 * ---------------------------------------------------------------------------- */
function initCounters(reduceMotion) {
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length === 0) return;

  const parseTarget = (el) => parseFloat(el.getAttribute('data-count'));
  const formatValue = (value, decimals) => {
    if (decimals > 0) return value.toFixed(decimals);
    return Math.round(value).toString();
  };

  const animate = (el) => {
    const target = parseTarget(el);
    if (isNaN(target)) return;
    const raw = el.getAttribute('data-count');
    const decimals = raw.includes('.') ? (raw.split('.')[1] || '').length : 0;

    if (reduceMotion) {
      el.textContent = formatValue(target, decimals);
      return;
    }

    const duration = 1250;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatValue(target * eased, decimals);
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = formatValue(target, decimals);
      }
    };
    window.requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach((el) => {
      const raw = el.getAttribute('data-count');
      el.textContent = raw;
    });
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------------------
 * 7. FORM KONTAK KE WHATSAPP OTOMATIS
 * ---------------------------------------------------------------------------- */
function initWhatsAppForm() {
  const form = document.getElementById('whatsapp-form');
  const feedback = document.getElementById('form-feedback');
  if (!form) return;

  const TARGET_WHATSAPP_NUMBER = '6285889717020';

  const showFeedback = (message, type) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.remove('is-error', 'is-success');
    if (type) feedback.classList.add(type);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('sender-name');
    const emailInput = document.getElementById('sender-email');
    const topicInput = document.getElementById('sender-topic');
    const messageInput = document.getElementById('sender-message');

    const fields = [nameInput, emailInput, topicInput, messageInput].filter(Boolean);
    fields.forEach((el) => el.removeAttribute('aria-invalid'));

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const topic = topicInput ? topicInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !topic || !message) {
      [nameInput, emailInput, topicInput, messageInput].forEach((el, i) => {
        const value = [name, email, topic, message][i];
        if (el && !value) el.setAttribute('aria-invalid', 'true');
      });
      const firstEmpty = [nameInput, emailInput, topicInput, messageInput].find((el) => el && !el.value.trim());
      if (firstEmpty) firstEmpty.focus();
      showFeedback('Harap isi semua kolom sebelum mengirim.', 'is-error');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email)) {
      if (emailInput) {
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.focus();
      }
      showFeedback('Format email belum valid (contoh: nama@email.com).', 'is-error');
      return;
    }

    const whatsappMessage =
`Halo Faqihudin Ghilbani Akhmad,

Perkenalkan, saya: ${name}
Email: ${email}
Subjek / Keperluan: ${topic}

Pesan:
${message}

---
Dikirim melalui formulir kontak portofolio web.`;

    const waUrl = `https://wa.me/${TARGET_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

    showFeedback('Membuka WhatsApp... Silakan lanjutkan pengiriman pesan di WhatsApp.', 'is-success');
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      form.reset();
      showFeedback('', null);
    }, 5000);
  });
}

/* ----------------------------------------------------------------------------
 * 8. MODAL PRATINJAU PROJECT AI (LAZY IFRAME)
 * ---------------------------------------------------------------------------- */
function initProjectPreviewModal() {
  const modal = document.getElementById('preview-modal');
  if (!modal) return;

  const mount = modal.querySelector('[data-preview-mount]');
  const loading = modal.querySelector('[data-preview-loading]');
  const titleEl = modal.querySelector('[data-preview-title]');
  const openLink = modal.querySelector('[data-preview-open]');
  const closeBtn = modal.querySelector('[data-preview-close]');
  const backdrop = modal.querySelector('[data-preview-backdrop]');
  const triggers = document.querySelectorAll('.ai-preview-btn');

  if (!mount || !closeBtn) return;

  let activeIframe = null;
  let lastTrigger = null;
  let previousOverflow = '';

  const destroyIframe = () => {
    if (activeIframe) {
      try {
        activeIframe.src = 'about:blank';
      } catch (err) {
        // Abaikan jika iframe sudah tidak tersedia
      }
      activeIframe.remove();
      activeIframe = null;
    }
    mount.innerHTML = '';
  };

  const closeModal = () => {
    if (modal.hidden) return;
    destroyIframe();
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = previousOverflow;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  const handleKeydown = (e) => {
    if (modal.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = modal.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const openModal = (trigger) => {
    const src = trigger.getAttribute('data-preview');
    if (!src) return;

    lastTrigger = trigger;
    const title = trigger.getAttribute('data-title') || 'Pratinjau Project';
    if (titleEl) titleEl.textContent = title;
    if (openLink) openLink.href = src;

    destroyIframe();
    if (loading) loading.classList.remove('is-hidden');

    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = title;
    iframe.setAttribute('allow', 'fullscreen; autoplay; clipboard-write');
    iframe.setAttribute('allowfullscreen', '');

    iframe.addEventListener('load', () => {
      if (loading) loading.classList.add('is-hidden');
      try {
        iframe.contentDocument.addEventListener('keydown', (event) => {
          if (event.key === 'Escape' && !modal.hidden) {
            event.preventDefault();
            closeModal();
          }
        });
      } catch (err) {
        // Abaikan bila dokumen iframe tidak dapat diakses
      }
    });

    mount.appendChild(iframe);
    activeIframe = iframe;

    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('modal-open');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger));
  });

  closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', handleKeydown);
}
