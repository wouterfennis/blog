// Header theme toggle with three states: system (follow the OS), light and dark. Loaded on every page by
// _layouts/default.html. A saved light/dark choice is applied before first paint by the inline script in
// _includes/head.html; "system" is the absence of a saved choice. CSS picks the icon from data-theme on
// <html> (_sass/components.scss), this file handles clicks and keeps the label in sync. It also sends a
// `themechange` event (detail: the effective theme) for scripts that need to react.
(() => {
  const button = document.querySelector('.theme-toggle');
  if (!button) {
    return;
  }
  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const TRANSITION_MS = 300;

  /**
   * Reads the theme the operating system asks for.
   *
   * @returns {'light'|'dark'} The OS theme.
   */
  const osTheme = () => (darkQuery.matches ? 'dark' : 'light');

  /**
   * Reads the visitor's choice: an explicit theme, or system when nothing is saved.
   *
   * @returns {'system'|'light'|'dark'} The current choice.
   */
  const currentChoice = () => root.dataset.theme || 'system';

  /**
   * Works out the theme the page shows right now.
   *
   * @returns {'light'|'dark'} The theme in effect.
   */
  const effectiveTheme = () => root.dataset.theme || osTheme();

  /**
   * Picks the choice the next click moves to. From system, the first click always changes what you see
   * (to the opposite of the OS theme); the second picks the OS theme explicitly, the third goes back to system.
   *
   * @returns {'system'|'light'|'dark'} The next choice.
   */
  const nextChoice = () => {
    const current = currentChoice();
    if (current === 'system') {
      return osTheme() === 'dark' ? 'light' : 'dark';
    }
    return current === osTheme() ? 'system' : osTheme();
  };

  /**
   * Updates the button label so it names the current choice and what a click does.
   */
  const syncLabel = () => {
    const label = `Theme: ${currentChoice()}. Switch to ${nextChoice()}`;
    button.setAttribute('aria-label', label);
    button.title = label;
  };

  /**
   * Saves the choice for later visits; system removes the saved value.
   *
   * @param {'system'|'light'|'dark'} choice The choice to keep.
   */
  const saveChoice = (choice) => {
    try {
      if (choice === 'system') {
        localStorage.removeItem('theme');
      } else {
        localStorage.setItem('theme', choice);
      }
    } catch {
      // Storage unavailable (private mode, blocked cookies): the choice lasts for this page only.
    }
  };

  /**
   * Points the theme-color meta tags at the chosen theme. The colours come from _data/theme.yml via data
   * attributes on the tags (see head.html). For system, each tag gets its media query back so the browser
   * picks one again.
   *
   * @param {'system'|'light'|'dark'} choice The choice just made.
   */
  const syncThemeColor = (choice) => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      if (choice === 'system') {
        meta.media = `(prefers-color-scheme: ${meta.dataset.scheme})`;
        meta.content = meta.dataset[meta.dataset.scheme];
      } else {
        meta.removeAttribute('media');
        meta.content = meta.dataset[choice];
      }
    });
  };

  /**
   * Applies a choice to the page: data-theme on <html>, with a short colour fade for the click itself
   * so page loads and hovers are unaffected.
   *
   * @param {'system'|'light'|'dark'} choice The choice to show.
   */
  const applyChoice = (choice) => {
    root.classList.add('theme-transition');
    window.setTimeout(() => root.classList.remove('theme-transition'), TRANSITION_MS);
    if (choice === 'system') {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = choice;
    }
  };

  button.addEventListener('click', () => {
    const choice = nextChoice();
    applyChoice(choice);
    saveChoice(choice);
    syncThemeColor(choice);
    syncLabel();
    document.dispatchEvent(new CustomEvent('themechange', { detail: effectiveTheme() }));
  });

  darkQuery.addEventListener('change', syncLabel);
  syncLabel();
})();
