(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Sticky header shadow on scroll
  const header = document.querySelector('header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('shadow', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu toggle
  const menuBtn = $('#mobileMenuBtn');
  const mobileMenu = $('#mobileMenu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.classList.toggle('hidden');
      document.body.style.overflow = expanded ? '' : 'hidden';
    });
    $$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
  }

  // Smooth scroll for internal anchors
  $$("a[href^='#']").forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#' || targetId.length < 2) return;
      const target = $(targetId);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 72; // header offset
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  // Project filtering
  function filterProjects(category) {
    const cards = $$('[data-category]');
    const buttons = $$('.filter-btn');
    buttons.forEach((btn) => {
      const active = btn.dataset.filter === category || (category === 'all' && btn.dataset.filter === 'all');
      btn.classList.toggle('bg-primary', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-primary', active);
    });
    cards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.classList.toggle('hidden', !match);
    });
  }
  window.filterProjects = filterProjects;
  // Attach filter handlers
  $$('.filter-btn').forEach((btn) => btn.addEventListener('click', () => filterProjects(btn.dataset.filter || 'all')));
  // Default filter
  filterProjects('all');

  // Before/after sliders
  function updateAfterClip(container, value) {
    const afterImg = $('.after-img', container);
    if (!afterImg) return;
    const pct = Math.max(0, Math.min(100, Number(value)));
    afterImg.style.clipPath = `inset(0 ${100 - pct}% 0 0)`; // reveal left pct%
  }
  $$('.before-after').forEach((wrap) => {
    const range = $('.before-after-range', wrap);
    if (!range) return;
    updateAfterClip(wrap, range.value);
    range.addEventListener('input', () => updateAfterClip(wrap, range.value));
  });

  // Project modal
  const modal = $('#projectModal');
  const modalTitle = $('#modalTitle');
  const modalClient = $('#modalClient');
  const modalTimeline = $('#modalTimeline');
  const modalBudget = $('#modalBudget');
  const modalResults = $('#modalResults');
  let lastFocus = null;
  let focusables = [];
  let focusTrapHandler = null;
  const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  function openModal(data) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.remove('hidden');
    modal.removeAttribute('aria-hidden');
    if (modalTitle) modalTitle.textContent = data.title || 'Project Details';
    if (modalClient) modalClient.textContent = data.client || '—';
    if (modalTimeline) modalTimeline.textContent = data.timeline || '—';
    if (modalBudget) modalBudget.textContent = data.budget || '—';
    if (modalResults) modalResults.textContent = data.results || '—';
    // focus management & trap
    focusables = Array.from(modal.querySelectorAll(focusableSelectors)).filter((el) => !el.hasAttribute('disabled'));
    const firstFocusable = focusables[0];
    if (firstFocusable) firstFocusable.focus();
    focusTrapHandler = (e) => {
      if (e.key !== 'Tab') return;
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    modal.addEventListener('keydown', focusTrapHandler);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    if (focusTrapHandler) modal.removeEventListener('keydown', focusTrapHandler);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  $$('.open-project').forEach((btn) => btn.addEventListener('click', () => {
    openModal({
      title: btn.dataset.title,
      client: btn.dataset.client,
      timeline: btn.dataset.timeline,
      budget: btn.dataset.budget,
      results: btn.dataset.results,
    });
  }));
  $$('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // Testimonials carousel
  const track = $('#testimonialTrack');
  const prevBtn = $('#testimonialPrev');
  const nextBtn = $('#testimonialNext');
  let slideIndex = 0;
  const slides = track ? Array.from(track.children) : [];
  const slideCount = slides.length;
  function updateCarousel() {
    if (!track) return;
    const offset = -slideIndex * 100;
    track.style.transform = `translateX(${offset}%)`;
  }
  function nextSlide() {
    slideIndex = (slideIndex + 1) % slideCount;
    updateCarousel();
  }
  function prevSlide() {
    slideIndex = (slideIndex - 1 + slideCount) % slideCount;
    updateCarousel();
  }
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  let autoTimer = null;
  function startAuto() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(nextSlide, 5000);
  }
  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }
  if (track && track.parentElement) {
    track.parentElement.addEventListener('mouseenter', stopAuto);
    track.parentElement.addEventListener('mouseleave', startAuto);
  }
  startAuto();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  });

  // Contact form validation
  const form = $('#contactForm');
  const alertBox = $('#formAlert');
  function setInvalid(input, invalid) {
    input.classList.toggle('ring-2', invalid);
    input.classList.toggle('ring-red-500', invalid);
  }
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      let valid = true;
      ['name', 'email', 'phone', 'projectType', 'message'].forEach((field) => {
        const input = form.querySelector(`[name="${field}"]`);
        if (!input) return;
        const value = String(formData.get(field) || '').trim();
        let ok = value.length > 0;
        if (ok && field === 'email') ok = /.+@.+\..+/.test(value);
        if (ok && field === 'phone') ok = /^\+?\d[\d\s-]{6,}$/.test(value);
        setInvalid(input, !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;
      if (alertBox) {
        alertBox.classList.remove('hidden');
        alertBox.focus && alertBox.focus();
        setTimeout(() => alertBox.classList.add('hidden'), 5000);
      }
      form.reset();
    });
  }

  // Reveal animations
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('reveal-visible'));
  }
})();


