/* Portfolio micro-interactions. Existing navigation and recommendations stay intact. */
(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  const links = Array.from(document.querySelectorAll('#main-navigation a[href^="#"]'));
  const sections = links.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(item => item.section);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Active navigation and 2. reading progress.
  if (nav && !nav.querySelector('.portfolio-progress')) {
    const progress = document.createElement('div');
    progress.className = 'portfolio-progress';
    progress.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    progress.append(bar);
    nav.append(progress);
    let queued = false;
    function update() {
      queued = false;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, window.scrollY);
      bar.style.transform = `scaleX(${max ? Math.min(1, y / max) : 0})`;
      const threshold = nav.getBoundingClientRect().bottom + 36;
      let active = null;
      for (const item of sections) {
        if (item.section.getBoundingClientRect().top <= threshold) active = item.link;
      }
      if (max > 0 && y >= max - 3 && sections.length) active = sections.at(-1).link;
      links.forEach(link => {
        if (link === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    function requestUpdate() {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('load', requestUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(document.body);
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
