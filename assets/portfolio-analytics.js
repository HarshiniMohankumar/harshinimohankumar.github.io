(() => {
  'use strict';

  if (document.getElementById('portfolio-analytics-panel')) return;

  const measurementId = 'G-YNVKW4SSK2';
  const preferenceKey = 'portfolio-analytics-consent-v1';
  const retentionDays = 180;
  const retentionMs = retentionDays * 86400000;
  const disableKey = `ga-disable-${measurementId}`;
  let accepted = false;
  let tagStarted = false;
  let observer;
  let expiryTimer;
  let returnFocus;

  window[disableKey] = true;

  function readPreference() {
    try {
      const value = JSON.parse(localStorage.getItem(preferenceKey));
      if (value && ['accepted', 'declined'].includes(value.choice) &&
          Number.isFinite(value.expiresAt) && value.expiresAt > Date.now()) {
        return value;
      }
    } catch { /* Ask again if storage is unavailable or invalid. */ }
    return null;
  }

  function deleteAnalyticsCookies() {
    const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0])
      .filter(name => name === '_ga' || name.startsWith('_ga_'));
    const labels = location.hostname.split('.');
    const domains = ['', ...labels.map((_, index) => `.${labels.slice(index).join('.')}`)];
    const segments = location.pathname.split('/');
    const paths = new Set(['/']);
    for (let index = 1; index < segments.length; index++) {
      paths.add(`${segments.slice(0, index + 1).join('/')}/`);
      paths.add(segments.slice(0, index + 1).join('/') || '/');
    }
    for (const name of names) {
      for (const domain of domains) {
        for (const path of paths) {
          document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`;
        }
      }
    }
  }

  const panel = document.createElement('section');
  panel.id = 'portfolio-analytics-panel';
  panel.className = 'portfolio-analytics-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'portfolio-analytics-title');
  panel.innerHTML = `
    <h2 id="portfolio-analytics-title">Portfolio analytics</h2>
    <p>This website uses Google Analytics cookies to measure traffic and engagement.</p>
    <details>
      <summary>Analytics privacy information</summary>
      <div class="portfolio-analytics-details">
        <p>Harshini Mohan Kumar uses Google Analytics 4, provided by Google Ireland Limited,
          to understand traffic, page engagement, CV downloads, case-study views and contact-link clicks.
          Article clicks can also be measured when articles are added.</p>
        <p>With your consent, Google processes page visits, interactions, referring websites,
          device and browser information, approximate location and pseudonymous cookie identifiers.
          Your IP address is transmitted as part of the connection to Google.
          Processing may involve Google servers outside the EU, including in the United States.</p>
        <p>Analytics runs on the basis of your consent under Article 6(1)(a) GDPR and
          Section 25(1) TDDDG. Analytics cookies expire after up to 180 days.
          Your consent choice is stored locally for 180 days. Advertising storage,
          advertising user data, ad personalization and Google Signals are disabled in this integration.
          Individual event data is retained for two months;
          aggregated reports may remain available for longer.</p>
        <p>You may decline or withdraw consent using Analytics settings at any time.
          Withdrawing stops future collection and removes this site's accessible Google Analytics cookies.
          It does not undo processing that already occurred. If browser storage is blocked,
          your choice applies to this page visit.</p>
        <p>For access, erasure or other data-protection requests, contact
          <a href="mailto:harshinimohan.pm@gmail.com">harshinimohan.pm@gmail.com</a>.
          You may also complain to a data-protection supervisory authority.</p>
        <p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from partner sites</a></p>
      </div>
    </details>
    <div class="portfolio-analytics-actions">
      <button type="button" data-analytics-choice="declined">Decline analytics</button>
      <button type="button" data-analytics-choice="accepted">Accept analytics</button>
    </div>
    <button class="portfolio-analytics-close" type="button" hidden>Close settings</button>`;
  document.body.appendChild(panel);

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'portfolio-analytics-settings';
  settings.textContent = 'Analytics settings';
  settings.setAttribute('aria-controls', panel.id);
  settings.setAttribute('aria-expanded', 'false');
  const footer = document.querySelector('footer .wrap') || document.querySelector('footer') || document.body;
  footer.appendChild(settings);

  const closeButton = panel.querySelector('.portfolio-analytics-close');

  function showPanel(moveFocus = false) {
    panel.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    closeButton.hidden = !readPreference();
    if (moveFocus) {
      returnFocus = document.activeElement;
      panel.querySelector('button').focus();
    }
  }

  function hidePanel() {
    panel.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      returnFocus.focus();
      returnFocus = null;
    }
  }

  function track(name, parameters) {
    if (accepted && !window[disableKey]) {
      window.gtag('event', name, { ...parameters, send_to: measurementId });
    }
  }

  function startCaseStudyTracking() {
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const caseId = entry.target.closest('.case').classList.contains('case2')
            ? 'partner_platform' : 'decathlon_play';
          track('case_study_view', { case_study: caseId });
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.5 });
    document.querySelectorAll('section.case').forEach(section => {
      const heading = section.querySelector('h3');
      if (heading) observer.observe(heading);
    });
  }

  function startAnalytics() {
    accepted = true;
    window[disableKey] = false;
    if (tagStarted) return;
    tagStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: retentionDays * 86400,
      cookie_update: false,
      cookie_path: '/',
      page_location: `${location.origin}${location.pathname}`,
      page_referrer: document.referrer ? new URL(document.referrer).origin + new URL(document.referrer).pathname : ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
    startCaseStudyTracking();
  }

  function stopAnalytics() {
    accepted = false;
    window[disableKey] = true;
    observer?.disconnect();
    window.clearTimeout(expiryTimer);
    deleteAnalyticsCookies();
    // Reload removes the Google tag and its automatic event listeners after withdrawal.
    if (tagStarted) location.reload();
  }

  function scheduleExpiry(preference) {
    window.clearTimeout(expiryTimer);
    // Long timeouts exceed the browser limit, so recheck the timestamp once a day.
    expiryTimer = window.setTimeout(() => {
      const current = readPreference();
      if (!current) {
        stopAnalytics();
        showPanel();
      } else {
        scheduleExpiry(current);
      }
    }, Math.min(preference.expiresAt - Date.now(), 86400000));
  }

  function choose(choice) {
    const preference = { choice, expiresAt: Date.now() + retentionMs };
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(preference));
    } catch { /* Use the visitor's choice for this page visit. */ }
    hidePanel();
    if (choice === 'accepted') {
      startAnalytics();
      scheduleExpiry(preference);
    } else {
      stopAnalytics();
    }
  }

  panel.querySelectorAll('[data-analytics-choice]').forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.analyticsChoice));
  });
  settings.addEventListener('click', () => showPanel(true));
  closeButton.addEventListener('click', hidePanel);

  document.addEventListener('click', event => {
    if (!accepted) return;
    const link = event.target.closest('a[href]');
    if (!link || panel.contains(link)) return;
    const href = link.getAttribute('href');
    if (/Harshini_Mohan_Kumar_CV\.pdf(?:[?#]|$)/i.test(href)) {
      track('cv_download', { placement: link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : 'body' });
    } else if (href.startsWith('mailto:')) {
      track('contact_click', { channel: 'email' });
    } else if (link.matches('footer a[href*="linkedin.com"]')) {
      track('contact_click', { channel: 'linkedin' });
    } else if (link.dataset.articleId) {
      track('article_click', { article_id: link.dataset.articleId });
    }
  });

  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    const current = readPreference();
    if (current?.choice === 'accepted') {
      hidePanel();
      startAnalytics();
      scheduleExpiry(current);
    } else {
      stopAnalytics();
      if (!current) showPanel();
      else hidePanel();
    }
  });

  const saved = readPreference();
  if (saved?.choice === 'accepted') {
    startAnalytics();
    scheduleExpiry(saved);
  } else {
    deleteAnalyticsCookies();
    if (!saved) showPanel();
  }
})();
