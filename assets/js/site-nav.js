// Mobile menu button in _includes/header.html, loaded on every page by _layouts/default.html.
// Below 601px the links collapse behind a real button with aria-expanded, so screen readers hear
// "Menu, collapsed/expanded". Escape and a click outside close the menu. The collapsed state comes from
// CSS and the js class that the inline script in _includes/head.html sets before first paint (no layout
// shift); without JavaScript there is no js class and the links stay visible.
(() => {
  const nav = document.querySelector('.site-nav');
  const button = nav?.querySelector('.nav-toggle');
  if (!button) {
    return;
  }

  /**
   * Tells whether the menu is currently open.
   *
   * @returns {boolean} True when the links are shown.
   */
  const isOpen = () => nav.classList.contains('is-open');

  /**
   * Opens or closes the menu and keeps aria-expanded in step with it.
   *
   * @param {boolean} open True to show the links, false to collapse them.
   */
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };

  button.addEventListener('click', () => setOpen(!isOpen()));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) {
      return;
    }
    setOpen(false);
    button.focus();
  });

  document.addEventListener('click', (event) => {
    if (isOpen() && !nav.contains(event.target)) {
      setOpen(false);
    }
  });
})();
