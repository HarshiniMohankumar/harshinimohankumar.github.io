/* Portfolio micro-interactions. Existing navigation and recommendations stay intact. */
(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  const links = Array.from(document.querySelectorAll('#main-navigation a[href^="#"]'));
  const sections = links.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(item => item.section);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Active navigation and 2. reading progress.

if (nav && !document.querySelector('.portfolio-vertical-progress')) {

  // Desktop vertical indicator
  const progress = document.createElement('div');
  progress.className = 'portfolio-vertical-progress';
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-label', 'Reading progress');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');

  progress.innerHTML = `
    <span class="portfolio-progress-value">0%</span>
    <div class="portfolio-progress-track">
      <span class="portfolio-progress-fill"></span>
    </div>
  `;

  document.body.append(progress);

  const bar = progress.querySelector('.portfolio-progress-fill');
  const value = progress.querySelector('.portfolio-progress-value');

  // Mobile circular indicator
  const mobileProgress = document.createElement('div');
  mobileProgress.className = 'portfolio-mobile-progress';
  mobileProgress.setAttribute('role', 'progressbar');
  mobileProgress.setAttribute('aria-label', 'Reading progress');
  mobileProgress.setAttribute('aria-valuemin', '0');
  mobileProgress.setAttribute('aria-valuemax', '100');

  mobileProgress.innerHTML = `
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17"
        fill="none"
        stroke="#e5e9f2"
        stroke-width="2.5"/>

      <circle class="mobile-progress-ring"
        cx="20" cy="20" r="17"
        fill="none"
        stroke="#2843c7"
        stroke-width="2.5"
        stroke-linecap="round"
        pathLength="100"
        stroke-dasharray="100"
        stroke-dashoffset="100"
        transform="rotate(-90 20 20)"/>

      <text class="mobile-progress-value"
        x="20" y="23.5"
        text-anchor="middle"
        font-size="10"
        font-weight="600"
        fill="#2843c7">0%</text>
    </svg>
  `;

  const menuToggle = nav.querySelector('.mobile-menu-toggle');

  if (menuToggle) {
    (nav.querySelector('.mobile-cv-link') || menuToggle).before(mobileProgress);
  }

  const ring = mobileProgress.querySelector('.mobile-progress-ring');
  const mobileValue = mobileProgress.querySelector('.mobile-progress-value');

  let queued = false;

  function update() {
    queued = false;

    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const y = Math.max(0, window.scrollY);
    const ratio = max ? Math.min(1, y / max) : 0;
    const percent = Math.round(ratio * 100);

    // Desktop progress
    bar.style.transform = `scaleY(${ratio})`;
    value.textContent = `${percent}%`;

    // Mobile progress
    ring.setAttribute('stroke-dashoffset', 100 - ratio * 100);
    mobileValue.textContent = `${percent}%`;

    progress.setAttribute('aria-valuenow', percent);
    mobileProgress.setAttribute('aria-valuenow', percent);

    // Preserve active navigation highlighting
    const threshold = nav.getBoundingClientRect().bottom + 36;
    let active = null;

    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= threshold) {
        active = item.link;
      }
    }

    if (max > 0 && y >= max - 3 && sections.length) {
      active = sections.at(-1).link;
    }

    links.forEach(link => {
      if (link === active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function requestUpdate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);

  if ('ResizeObserver' in window) {
    new ResizeObserver(requestUpdate).observe(document.body);
  }

  document.addEventListener('toggle', requestUpdate, true);

  requestUpdate();
}
  // 3. Product image lightbox, with keyboard-accessible expand buttons.
  const screenshots = document.querySelectorAll(
    '#work .mobileWebIntro img, #work .showcaseMedia img, #work .appScreens img, .case2 .visual img, .case2 .evidence img.contain'
  );
  if (screenshots.length && typeof HTMLDialogElement !== 'undefined' && !document.querySelector('.portfolio-lightbox')) {
    const dialog = document.createElement('dialog');
    dialog.className = 'portfolio-lightbox';
    dialog.setAttribute('aria-labelledby', 'portfolio-lightbox-title');
    dialog.innerHTML = `
      <div class="portfolio-lightbox-head">
        <span id="portfolio-lightbox-title"></span>
        <button type="button" aria-label="Close image" autofocus>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <img alt="">
      <a target="_blank" rel="noopener noreferrer">Open original image</a>`;
    document.body.append(dialog);
    const image = dialog.querySelector('img');
    const title = dialog.querySelector('#portfolio-lightbox-title');
    const close = dialog.querySelector('button');
    const original = dialog.querySelector('a');
    let trigger = null;
    function openImage(img, button) {
      trigger = button;
      image.src = img.currentSrc || img.src;
      image.alt = img.alt || 'Product screenshot';
      title.textContent = image.alt;
      original.href = image.src;
      dialog.showModal();
      document.documentElement.classList.add('portfolio-lightbox-open');
      close.focus();
    }
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    }});
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('portfolio-lightbox-open');
      if (trigger) trigger.focus({ preventScroll: true });
      image.removeAttribute('src');
    });
    screenshots.forEach(img => {
      const host = img.parentElement;
      host.classList.add('portfolio-zoom-host');
      img.classList.add('portfolio-zoomable');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'portfolio-zoom';
      button.dataset.slot = Array.from(host.querySelectorAll('img')).indexOf(img);
      button.setAttribute('aria-label', 'Enlarge ' + (img.alt || 'product screenshot'));
      button.title = 'Enlarge image';
      button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5M7.5 10.5h6M10.5 7.5v6"/></svg>';
      host.append(button);
      button.addEventListener('click', () => openImage(img, button));
      img.tabIndex = 0;
img.setAttribute('role', 'button');
img.setAttribute('aria-label', 'Enlarge ' + img.alt);

img.addEventListener('click', () => openImage(img, img));

img.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openImage(img, img);
  }
});
    });
  }

  // 4. Respect reduced motion in the existing mobile recommendation close action.
  document.addEventListener('click', event => {
    if (!reducedMotion.matches || !(event.target instanceof Element)) return;
    const button = event.target.closest('.recMobileClose');
    if (!button) return;
    const details = button.closest('.recDetails');
    if (!details) return;
    event.preventDefault();
    event.stopPropagation();
    details.open = false;
    details.querySelector('summary')?.focus({ preventScroll: true });
    details.closest('.recCard')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, true);

  // 5. Very subtle, one-time entrance on section headings. Never hide content.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        if (!reducedMotion.matches) entry.target.classList.add('portfolio-enter');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('section .sectionHead, .caseHero, #contact .connect-copy').forEach(el => observer.observe(el));
  }
})();
/* Desktop section milestone navigation */

(() => {

  if (document.querySelector('.portfolio-milestones')) return;

  const items = [
    ['Introduction', '.hero'],
    ['What I bring', '.hero + section'],
    ['Case study 01', '#work'],
    ['Case study 02', '.case2'],
    ['Behind the product', '.behindProduct'],
    ['How I work', '#how'],
    ['Recommendations', '#recommendations'],
    ['About', '#about'],
    ['Articles', '#articles'],
    ['Contact', '#contact']
  ]
    .map(([name, selector]) => ({
      name,
      section: document.querySelector(selector)
    }))
    .filter(item => item.section);

  const rail = document.createElement('nav');
  rail.className = 'portfolio-milestones';
  rail.setAttribute('aria-label', 'Portfolio section navigation');

  const percentage = document.createElement('span');
  percentage.className = 'milestone-percentage';
  percentage.textContent = '0%';
  rail.append(percentage);

  const desktop = window.matchMedia('(min-width: 1280px) and (hover: hover), (min-width: 1280px) and (pointer: fine), (min-width: 1280px) and (pointer: none), (width > 1440px)');
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  items.forEach(item => {

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'portfolio-milestone';
    button.setAttribute('aria-label', 'Jump to ' + item.name);

    button.innerHTML = `
      <span class="milestone-label"></span>
      <span class="milestone-dot" aria-hidden="true"></span>
    `;

    item.button = button;
    item.label = button.querySelector('.milestone-label');
    item.label.textContent = item.name;

    button.addEventListener('click', () => {

      const navHeight =
        document.querySelector('.nav')?.offsetHeight || 68;

      const top = item.section.matches('.hero')
        ? 0
        : item.section.getBoundingClientRect().top
          + window.scrollY - navHeight - 16;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });

    });

    rail.append(button);

  });

  document.body.append(rail);
  desktop.addEventListener('change', requestUpdate);

  let queued = false;

  function update() {

    queued = false;

    if (!desktop.matches || !items.length) return;

    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const y = Math.max(0, window.scrollY);

    const percent = max
      ? Math.round(Math.min(1, y / max) * 100)
      : 0;

    percentage.textContent = `${percent}%`;

    const threshold =
      (document.querySelector('.nav')?.offsetHeight || 68) + 36;

    let active = 0;

    items.forEach((item, index) => {
      if (item.section.getBoundingClientRect().top <= threshold) {
        active = index;
      }
    });

    if (max > 0 && y >= max - 3) {
      active = items.length - 1;
    }

    items.forEach((item, index) => {

      item.button.classList.toggle(
        'is-complete', index < active
      );

      item.button.classList.toggle(
        'is-active', index === active
      );

      if (index === active) {
        item.button.setAttribute('aria-current', 'location');
        item.label.textContent = `${percent}% · ${item.name}`;
      } else {
        item.button.removeAttribute('aria-current');
        item.label.textContent = item.name;
      }

    });

  }

  function requestUpdate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);
  document.addEventListener('toggle', requestUpdate, true);

  if ('ResizeObserver' in window) {
    new ResizeObserver(requestUpdate).observe(document.body);
  }

  requestUpdate();

})();
/* Professional journey — scroll-driven travelling light */

(() => {

  const track = document.querySelector('.career-journey-track');
  const panel = document.querySelector('.career-journey-panel');

  if (!track || !panel) return;

  const dots = Array.from(
    track.querySelectorAll('.career-dot')
  );

  if (dots.length < 2) return;

  const desktop = window.matchMedia('(min-width: 1280px) and (hover: hover), (min-width: 1280px) and (pointer: fine), (min-width: 1280px) and (pointer: none), (width > 1440px)');
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let queued = false;

  function updateJourney() {

    queued = false;

    const enabled = desktop.matches && !reducedMotion.matches;

    track.classList.toggle('has-travelling-light', enabled);

    if (!enabled) return;

    const panelRect = panel.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();

    const firstDot = dots[0].getBoundingClientRect();
    const lastDot = dots[dots.length - 1].getBoundingClientRect();

    const firstX =
      firstDot.left + firstDot.width / 2 - trackRect.left;

    const lastX =
      lastDot.left + lastDot.width / 2 - trackRect.left;

    const start = window.innerHeight * 0.90;
    const end = window.innerHeight * 0.20;

    const progress = Math.max(
      0,
      Math.min(1, (start - panelRect.top) / (start - end))
    );

    const position = firstX + (lastX - firstX) * progress;

    track.style.setProperty(
      '--career-light-x',
      `${position}px`
    );

    track.style.setProperty(
      '--career-light-fill',
      `${Math.max(0, position - 9)}px`
    );

  }

  function requestUpdate() {

    if (!queued) {
      queued = true;
      requestAnimationFrame(updateJourney);
    }

  }

  window.addEventListener('scroll', requestUpdate, {
    passive: true
  });

  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);

  desktop.addEventListener('change', requestUpdate);
  reducedMotion.addEventListener('change', requestUpdate);

  requestUpdate();

})();/* Adapt scroll indicator to dark background */
(() => {
  function updateContrast() {
    const rail = document.querySelector('.portfolio-milestones');
    const about = document.querySelector('#about');

    if (!rail || !about) return;

    const dark = about.getBoundingClientRect();

    const items = [
      ...rail.querySelectorAll('.milestone-dot'),
      ...Array.from(rail.children).filter(
        el => !el.matches('.portfolio-milestone')
          && !el.querySelector('.milestone-dot')
      )
    ];

    items.forEach(item => {
      const rect = item.getBoundingClientRect();
      const y = rect.top + rect.height / 2;

      item.classList.toggle(
        'on-dark',
        y >= dark.top && y <= dark.bottom
      );
    });
  }

  window.addEventListener('scroll', updateContrast, { passive: true });
  window.addEventListener('resize', updateContrast);
  window.addEventListener('load', updateContrast);

  updateContrast();
})();/* Mobile vertical career journey animation */

(() => {
  const track = document.querySelector('.career-journey-track');

  if (!track) return;

  const dots = Array.from(
    track.querySelectorAll('.career-dot')
  );

  if (dots.length < 2) return;

  const mobile = window.matchMedia('(width < 1280px), (max-width: 1440px) and (hover: none) and (pointer: coarse)');
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let queued = false;

  function updateMobileJourney() {
    queued = false;

    track.classList.toggle(
      'mobile-career-light',
      mobile.matches
    );

    if (!mobile.matches) return;

    const trackRect = track.getBoundingClientRect();
    const first = dots[0].getBoundingClientRect();
    const last = dots[dots.length - 1].getBoundingClientRect();

    const firstY =
      first.top + first.height / 2 - trackRect.top;

    const lastY =
      last.top + last.height / 2 - trackRect.top;

    const length = lastY - firstY;

    const readingPoint = window.innerHeight * 0.55;

    const travelled = reducedMotion.matches
      ? 0
      : Math.max(
          0,
          Math.min(
            length,
            readingPoint - trackRect.top - firstY
          )
        );

    track.style.setProperty(
      '--mobile-career-start', `${firstY}px`
    );

    track.style.setProperty(
      '--mobile-career-length', `${length}px`
    );

    track.style.setProperty(
      '--mobile-career-fill', `${travelled}px`
    );

    track.style.setProperty(
      '--mobile-career-y', `${firstY + travelled}px`
    );
  }

  function requestUpdate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateMobileJourney);
    }
  }

  window.addEventListener('scroll', requestUpdate, {
    passive: true
  });

  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);
  reducedMotion.addEventListener('change', requestUpdate);
  mobile.addEventListener('change', requestUpdate);

  requestUpdate();
})();