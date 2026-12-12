// Opt-in consent for Google Analytics (GDPR/ePrivacy, CCPA/CPRA and other US state laws).
// Nothing from Google loads until the visitor accepts. Reject is as easy as accept, the choice can be
// changed at any time from the footer. Global Privacy Control counts as a "no" (no banner);
// Do Not Track has no legal weight, so those visitors see the banner with a note about their signal.
(function() {
  var STORAGE_KEY = 'consent-analytics';
  var VERSION = 1;                                  // bump when the purposes change, to ask again
  var MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365;      // ask again after 12 months
  var COOKIE_MAX_AGE_S = 60 * 60 * 24 * 390;       // _ga cookies live at most 13 months

  var script = document.querySelector('script[data-ga-id]');
  var gaId = script ? script.getAttribute('data-ga-id') : '';
  var banner = document.getElementById('consent-banner');
  var gpcNote = banner && banner.querySelector('.consent__signal--gpc');
  var dntNote = banner && banner.querySelector('.consent__signal--dnt');
  var opener = null;
  var loaded = false;

  var gpc = navigator.globalPrivacyControl === true;
  var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';

  function readChoice() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || saved.v !== VERSION) return null;
      if (Date.now() - new Date(saved.at).getTime() > MAX_AGE_MS) return null;
      return saved.choice === 'granted' || saved.choice === 'denied' ? saved.choice : null;
    } catch (e) {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, choice: choice, at: new Date().toISOString() }));
    } catch (e) { /* storage unavailable: the choice holds for this page only */ }
  }

  function loadAnalytics() {
    if (!gaId || loaded) return;
    loaded = true;
    window['ga-disable-' + gaId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: COOKIE_MAX_AGE_S,
      cookie_flags: 'SameSite=Lax;Secure'
    });
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(tag);
  }

  function removeAnalytics() {
    if (gaId) window['ga-disable-' + gaId] = true;
    if (loaded && window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    // Delete the _ga cookies on this host and every parent domain Google may have used.
    var parts = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; domain=.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function(c) {
      var name = c.split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0 && name !== '_gid') return;
      domains.forEach(function(d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  function setBannerSpace(visible) {
    var root = document.documentElement;
    if (visible) {
      root.style.setProperty('--consent-height', banner.offsetHeight + 'px');
      root.classList.add('has-consent-banner');
    } else {
      root.classList.remove('has-consent-banner');
    }
  }

  function showBanner(fromSettings) {
    if (!banner) return;
    if (gpcNote) gpcNote.hidden = !gpc;
    if (dntNote) dntNote.hidden = !dnt || gpc;
    banner.hidden = false;
    setBannerSpace(true);
    if (fromSettings) banner.querySelector('[data-consent]').focus();
  }

  function hideBanner() {
    banner.hidden = true;
    setBannerSpace(false);
    if (opener) { opener.focus(); opener = null; }
  }

  if (banner) {
    banner.addEventListener('click', function(e) {
      var button = e.target.closest('[data-consent]');
      if (!button) return;
      var choice = button.getAttribute('data-consent') === 'accept' ? 'granted' : 'denied';
      saveChoice(choice);
      if (choice === 'granted') loadAnalytics(); else removeAnalytics();
      hideBanner();
    });
    window.addEventListener('resize', function() { if (!banner.hidden) setBannerSpace(true); });
  }

  document.querySelectorAll('[data-consent-open]').forEach(function(button) {
    button.addEventListener('click', function() {
      opener = button;
      showBanner(true);
    });
  });

  var choice = readChoice();
  if (choice === 'granted') loadAnalytics();
  else if (choice === null && !gpc) showBanner(false);
})();
