// Opt-in consent for Google Analytics (GDPR/ePrivacy, CCPA/CPRA and other US state laws).
// Loaded on every page by _includes/consent.html, which also holds the banner markup and passes the
// measurement ID (production builds only) in data-ga-id. The footer's "Cookie settings" button reopens the banner.
// Nothing from Google loads until the visitor accepts. Reject is as easy as accept, and the choice can be
// changed at any time. Global Privacy Control counts as a "no" (no banner); Do Not Track has no legal weight,
// so those visitors see the banner with a note about their signal. privacy.md describes all of this to visitors.
(() => {
  const STORAGE_KEY = 'consent-analytics';
  const VERSION = 1;                                 // bump when the purposes change, to ask again
  const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365;     // ask again after 12 months
  const COOKIE_MAX_AGE_S = 60 * 60 * 24 * 390;      // _ga cookies live at most 13 months

  const script = document.querySelector('script[data-ga-id]');
  const gaId = script ? script.getAttribute('data-ga-id') : '';
  const banner = document.getElementById('consent-banner');
  const gpcNote = banner?.querySelector('.consent__signal--gpc');
  const dntNote = banner?.querySelector('.consent__signal--dnt');
  const gpc = navigator.globalPrivacyControl === true;
  const dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let opener = null;
  let loaded = false;

  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || saved.v !== VERSION) return null;
      if (Date.now() - new Date(saved.at).getTime() > MAX_AGE_MS) return null;
      return saved.choice === 'granted' || saved.choice === 'denied' ? saved.choice : null;
    } catch {
      return null;
    }
  };

  const saveChoice = (choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, choice, at: new Date().toISOString() }));
    } catch {
      // Storage unavailable: the choice holds for this page only.
    }
  };

  const loadAnalytics = () => {
    if (!gaId || loaded) return;
    loaded = true;
    window[`ga-disable-${gaId}`] = false;
    window.dataLayer = window.dataLayer || [];
    // gtag.js expects the arguments object itself, so this must stay a regular function.
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: COOKIE_MAX_AGE_S,
      cookie_flags: 'SameSite=Lax;Secure',
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(tag);
  };

  const removeAnalytics = () => {
    if (gaId) window[`ga-disable-${gaId}`] = true;
    if (loaded && window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    // Delete the _ga cookies on this host and every parent domain Google may have used.
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
    document.cookie.split(';').forEach((c) => {
      const name = c.split('=')[0].trim();
      if (name !== '_ga' && !name.startsWith('_ga_') && name !== '_gid') return;
      domains.forEach((d) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
      });
    });
  };

  // Reserves space below the content while the banner is visible, so it never hides focused elements.
  const setBannerSpace = (visible) => {
    const root = document.documentElement;
    if (visible) {
      root.style.setProperty('--consent-height', `${banner.offsetHeight}px`);
      root.classList.add('has-consent-banner');
    } else {
      root.classList.remove('has-consent-banner');
    }
  };

  const showBanner = (fromSettings) => {
    if (!banner) return;
    if (gpcNote) gpcNote.hidden = !gpc;
    if (dntNote) dntNote.hidden = !dnt || gpc;
    banner.hidden = false;
    setBannerSpace(true);
    if (fromSettings) banner.querySelector('[data-consent]').focus();
  };

  const hideBanner = () => {
    banner.hidden = true;
    setBannerSpace(false);
    if (opener) {
      opener.focus();
      opener = null;
    }
  };

  if (banner) {
    banner.addEventListener('click', (e) => {
      const button = e.target.closest('[data-consent]');
      if (!button) return;
      const choice = button.getAttribute('data-consent') === 'accept' ? 'granted' : 'denied';
      saveChoice(choice);
      if (choice === 'granted') loadAnalytics();
      else removeAnalytics();
      hideBanner();
    });
    window.addEventListener('resize', () => {
      if (!banner.hidden) setBannerSpace(true);
    });
  }

  document.querySelectorAll('[data-consent-open]').forEach((button) => {
    button.addEventListener('click', () => {
      opener = button;
      showBanner(true);
    });
  });

  const choice = readChoice();
  if (choice === 'granted') loadAnalytics();
  else if (choice === null && !gpc) showBanner(false);
})();
