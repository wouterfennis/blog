// Code block helpers for posts, loaded by _layouts/post.html:
// a Copy button, a language label from the fenced block's identifier and keyboard access to scrollable blocks.
// The copy result is announced through one shared aria-live region, because a changing button
// label is not read out by every screen reader.
(() => {
  // Readable names for the fenced-block identifiers used in posts; others fall back to the identifier.
  const LANGUAGE_NAMES = {
    bash: 'Bash', bicep: 'Bicep', csharp: 'C#', cs: 'C#', js: 'JavaScript', javascript: 'JavaScript',
    json: 'JSON', powershell: 'PowerShell', ps1: 'PowerShell', sql: 'SQL', xml: 'XML', yaml: 'YAML',
    yml: 'YAML', html: 'HTML', css: 'CSS', ts: 'TypeScript', typescript: 'TypeScript', shell: 'Shell',
  };
  const PLAIN = new Set(['plaintext', 'text', 'txt']);
  const ANNOUNCE_DELAY_MS = 50;
  const RESET_DELAY_MS = 1500;

  const status = document.createElement('div');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  document.body.appendChild(status);

  /**
   * Reads a message out through the shared live region. It clears the region first, so the same message
   * twice in a row is still announced.
   *
   * @param {string} message The text for screen readers.
   */
  const announce = (message) => {
    status.textContent = '';
    setTimeout(() => {
      status.textContent = message;
    }, ANNOUNCE_DELAY_MS);
  };

  /**
   * Finds the language of a code block from its fenced-block identifier (language-csharp, language-yaml, ...).
   * Rouge puts the class on the wrapping div.language-* rather than on <code>, so that is searched too.
   *
   * @param {HTMLElement} codeEl The <code> element.
   * @returns {{ id: string|null, name: string|null, isMermaid: boolean }} The identifier and readable name
   *   (both null for plain text or no identifier), and whether it is a Mermaid block.
   */
  const languageOf = (codeEl) => {
    const className = codeEl.closest('[class*="language-"]')?.className ?? '';
    const match = /language-([\w+#-]+)/.exec(className);
    const id = match && !PLAIN.has(match[1]) ? match[1] : null;
    return {
      id,
      name: id ? (LANGUAGE_NAMES[id] || id) : null,
      isMermaid: /\blanguage-mermaid\b/.test(className),
    };
  };

  /**
   * Creates the Copy button for one code block.
   *
   * @param {HTMLElement} codeEl The <code> element whose text is copied.
   * @param {string|null} languageName The readable language name, or null when unknown.
   * @returns {HTMLButtonElement} The button, not yet in the page.
   */
  const createCopyButton = (codeEl, languageName) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy';
    button.className = 'code-copy-btn';
    const codeName = languageName ? `${languageName} code` : 'code';
    button.setAttribute('aria-label', `Copy ${codeName} to clipboard`);

    /**
     * Shows the result on the button for a moment and announces it.
     *
     * @param {string} text The short text for the button.
     * @param {string} message The full message for screen readers.
     */
    const flash = (text, message) => {
      button.textContent = text;
      announce(message);
      setTimeout(() => {
        button.textContent = 'Copy';
      }, RESET_DELAY_MS);
    };
    button.addEventListener('click', () => {
      navigator.clipboard.writeText(codeEl.innerText).then(
        () => flash('Copied!', 'Code copied to clipboard'),
        () => flash('Failed', 'Copying failed; select the code and copy it manually'),
      );
    });
    return button;
  };

  /**
   * Creates the small language label shown next to the Copy button. It is hidden from screen readers,
   * because the region label already names the language.
   *
   * @param {string} languageName The readable language name.
   * @returns {HTMLSpanElement} The label, not yet in the page.
   */
  const createLanguageLabel = (languageName) => {
    const label = document.createElement('span');
    label.className = 'code-lang';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = languageName;
    return label;
  };

  /**
   * Adds the Copy button, language label and keyboard access to one code block. Mermaid blocks are
   * skipped, because they are replaced by rendered diagrams and a button would be left dangling.
   *
   * @param {HTMLElement} codeEl The <code> element inside a <pre>.
   */
  const enhance = (codeEl) => {
    const language = languageOf(codeEl);
    if (language.isMermaid) {
      return;
    }
    const pre = codeEl.parentElement;
    // Scrollable code blocks must be reachable by keyboard.
    pre.setAttribute('tabindex', '0');
    pre.setAttribute('role', 'region');
    pre.setAttribute('aria-label', language.name ? `${language.name} code sample` : 'Code sample');

    const button = createCopyButton(codeEl, language.name);
    pre.after(button);
    if (language.id) {
      button.after(createLanguageLabel(language.name));
    }
  };

  document.querySelectorAll('pre > code').forEach(enhance);
})();
