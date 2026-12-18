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
  const EXPIRED = 'Thu, 01 Jan 1970 00:00:00 GMT';

  const script = document.querySelector('script[data-ga-id]');
  const gaId = script?.dataset.gaId ?? '';
  const banner = document.getElementById('consent-banner');
  const gpcNote = banner?.querySelector('.consent__signal--gpc');
  const dntNote = banner?.querySelector('.consent__signal--dnt');
  const gpc = navigator.globalPrivacyControl === true;
  const dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let opener = null;
  let loaded = false;

  /**
   * Reads the saved choice. A choice from an older consent version, or older than 12 months, no longer counts.
   *
   * @returns {'granted'|'denied'|null} The valid saved choice, or null when the visitor must be asked.
   */
  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const isCurrent = saved?.v === VERSION && Date.now() - new Date(saved.at).getTime() <= MAX_AGE_MS;
      if (!isCurrent) {
        return null;
      }
      return saved.choice === 'granted' || saved.choice === 'denied' ? saved.choice : null;
    } catch {
      return null;
    }
  };

  /**
   * Saves the choice with the consent version and the time it was made.
   *
   * @param {'granted'|'denied'} choice The visitor's choice.
   */
  const saveChoice = (choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, choice, at: new Date().toISOString() }));
    } catch {
      // Storage unavailable: the choice holds for this page only.
    }
  };

  /**
   * Sets up gtag with analytics storage only (no ads, no Google signals) and loads gtag.js. Runs once.
   */
  const loadAnalytics = () => {
    if (!gaId || loaded) {
      return;
    }
    loaded = true;
    window[`ga-disable-${gaId}`] = false;
    window.dataLayer = window.dataLayer || [];
    // gtag.js expects the arguments object itself, so this must stay a regular function.
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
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

  /**
   * Lists the cookie domain attributes for this host and every parent domain Google may have used.
   *
   * @returns {string[]} '' for the host itself, then '; domain=.example.com' style attributes.
   */
  const cookieDomains = () => {
    const parts = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) {
      domains.push(`; domain=.${parts.slice(i).join('.')}`);
    }
    return domains;
  };

  /**
   * Tells whether a cookie was set by Google Analytics.
   *
   * @param {string} name The cookie name.
   * @returns {boolean} True for _ga, _ga_* and _gid.
   */
  const isAnalyticsCookie = (name) => name === '_ga' || name.startsWith('_ga_') || name === '_gid';

  /**
   * Stops analytics after a rejection and deletes the _ga cookies it set.
   */
  const removeAnalytics = () => {
    if (gaId) {
      window[`ga-disable-${gaId}`] = true;
    }
    if (loaded && window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
    const domains = cookieDomains();
    document.cookie.split(';')
      .map((cookie) => cookie.split('=')[0].trim())
      .filter(isAnalyticsCookie)
      .forEach((name) => {
        domains.forEach((domain) => {
          document.cookie = `${name}=; expires=${EXPIRED}; path=/${domain}`;
        });
      });
  };

  /**
   * Reserves space below the content while the banner is visible, so it never hides focused elements.
   *
   * @param {boolean} visible True while the banner is shown.
   */
  const setBannerSpace = (visible) => {
    const root = document.documentElement;
    if (visible) {
      root.style.setProperty('--consent-height', `${banner.offsetHeight}px`);
      root.classList.add('has-consent-banner');
    } else {
      root.classList.remove('has-consent-banner');
    }
  };

  /**
   * Shows the banner, with the note about the visitor's privacy signal when there is one.
   *
   * @param {boolean} fromSettings True when opened from "Cookie settings": focus then moves to the first button.
   */
  const showBanner = (fromSettings) => {
    if (!banner) {
      return;
    }
    if (gpcNote) {
      gpcNote.hidden = !gpc;
    }
    if (dntNote) {
      dntNote.hidden = !dnt || gpc;
    }
    banner.hidden = false;
    setBannerSpace(true);
    if (fromSettings) {
      banner.querySelector('[data-consent]').focus();
    }
  };

  /**
   * Hides the banner and returns focus to the button that opened it, if any.
   */
  const hideBanner = () => {
    banner.hidden = true;
    setBannerSpace(false);
    if (opener) {
      opener.focus();
      opener = null;
    }
  };

  /**
   * Saves a choice from the banner and acts on it straight away.
   *
   * @param {'granted'|'denied'} choice The visitor's choice.
   */
  const applyChoice = (choice) => {
    saveChoice(choice);
    if (choice === 'granted') {
      loadAnalytics();
    } else {
      removeAnalytics();
    }
    hideBanner();
  };

  if (banner) {
    banner.addEventListener('click', (event) => {
      const button = event.target.closest('[data-consent]');
      if (button) {
        applyChoice(button.dataset.consent === 'accept' ? 'granted' : 'denied');
      }
    });
    window.addEventListener('resize', () => {
      if (!banner.hidden) {
        setBannerSpace(true);
      }
    });
  }

  document.querySelectorAll('[data-consent-open]').forEach((button) => {
    button.addEventListener('click', () => {
      opener = button;
      showBanner(true);
    });
  });

  const savedChoice = readChoice();
  if (savedChoice === 'granted') {
    loadAnalytics();
  } else if (savedChoice === null && !gpc) {
    showBanner(false);
  }
})();
