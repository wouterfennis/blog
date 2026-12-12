// Header light/dark toggle. Loaded on every page by _layouts/default.html.
// The saved choice is applied before first paint by the inline script in _includes/head.html;
// this file only handles clicks, keeps the button label in sync and announces the change with a
// `themechange` event (used by assets/js/mermaid-diagrams.js to re-render diagrams).
(() => {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const query = window.matchMedia('(prefers-color-scheme: dark)');

  const effective = () => root.getAttribute('data-theme') || (query.matches ? 'dark' : 'light');

  const sync = () => {
    btn.setAttribute('aria-label', effective() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };

  btn.addEventListener('click', () => {
    const next = effective() === 'dark' ? 'light' : 'dark';
    // Fade colours only for the click itself, so page loads and hovers are unaffected.
    root.classList.add('theme-transition');
    window.setTimeout(() => root.classList.remove('theme-transition'), 300);
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage unavailable (private mode, blocked cookies): the choice lasts for this page only.
    }
    // The colours come from _data/theme.yml via data attributes on the meta tags (see head.html).
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.removeAttribute('media');
      m.content = m.dataset[next];
    });
    sync();
    document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  });

  query.addEventListener('change', sync);
  sync();
})();
