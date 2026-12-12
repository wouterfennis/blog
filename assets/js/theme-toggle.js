// Header theme toggle with three states: system (follow the OS), light and dark. Loaded on every page by
// _layouts/default.html. A saved light/dark choice is applied before first paint by the inline script in
// _includes/head.html; "system" is the absence of a saved choice. CSS picks the icon from data-theme on
// <html> (_sass/components.scss), this file handles clicks and keeps the label in sync. It also sends a
// `themechange` event (detail: the effective theme) for scripts that need to react.
(() => {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const query = window.matchMedia('(prefers-color-scheme: dark)');

  const os = () => (query.matches ? 'dark' : 'light');
  const choice = () => root.dataset.theme || 'system';
  const effective = () => root.dataset.theme || os();

  // From system, the first click always changes what you see (to the opposite of the OS theme); the
  // second picks the OS theme explicitly, the third goes back to system.
  const next = () => {
    const current = choice();
    if (current === 'system') return os() === 'dark' ? 'light' : 'dark';
    return current === os() ? 'system' : os();
  };

  const sync = () => {
    const label = `Theme: ${choice()}. Switch to ${next()}`;
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };

  const save = (value) => {
    try {
      if (value === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', value);
    } catch {
      // Storage unavailable (private mode, blocked cookies): the choice lasts for this page only.
    }
  };

  // The colours come from _data/theme.yml via data attributes on the meta tags (see head.html). For
  // system, each tag gets its media query back so the browser picks one again.
  const syncThemeColor = (value) => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      if (value === 'system') {
        m.media = `(prefers-color-scheme: ${m.dataset.scheme})`;
        m.content = m.dataset[m.dataset.scheme];
      } else {
        m.removeAttribute('media');
        m.content = m.dataset[value];
      }
    });
  };

  btn.addEventListener('click', () => {
    const value = next();
    // Fade colours only for the click itself, so page loads and hovers are unaffected.
    root.classList.add('theme-transition');
    window.setTimeout(() => root.classList.remove('theme-transition'), 300);
    if (value === 'system') delete root.dataset.theme;
    else root.dataset.theme = value;
    save(value);
    syncThemeColor(value);
    sync();
    document.dispatchEvent(new CustomEvent('themechange', { detail: effective() }));
  });

  query.addEventListener('change', sync);
  sync();
})();
