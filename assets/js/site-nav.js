// Mobile menu button in _includes/header.html, loaded on every page by _layouts/default.html.
// Below 601px the links collapse behind a real button with aria-expanded, so screen readers hear
// "Menu, collapsed/expanded". Escape and a click outside close the menu; without JavaScript the
// js-nav class is never set and the links stay visible.
(() => {
  const nav = document.querySelector('.site-nav');
  const btn = nav?.querySelector('.nav-toggle');
  if (!btn) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };

  nav.classList.add('js-nav');
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('is-open')) return;
    setOpen(false);
    btn.focus();
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target)) setOpen(false);
  });
})();
