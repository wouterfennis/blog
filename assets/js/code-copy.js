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
  const PLAIN = ['plaintext', 'text', 'txt'];

  const status = document.createElement('div');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  document.body.appendChild(status);

  const announce = (text) => {
    // Clear first, so the same message twice in a row is still announced.
    status.textContent = '';
    setTimeout(() => { status.textContent = text; }, 50);
  };

  document.querySelectorAll('pre > code').forEach((codeEl) => {
    // Language from the fenced block's identifier (language-csharp, language-yaml, ...). Rouge puts the
    // class on the wrapping div.language-* rather than on <code>, so look there first.
    const langClass = codeEl.closest('[class*="language-"]')?.className ?? '';
    // Mermaid blocks are replaced by rendered diagrams, so a copy button would be left dangling.
    if (/\blanguage-mermaid\b/.test(langClass)) return;
    const pre = codeEl.parentElement;

    const match = /language-([\w+#-]+)/.exec(langClass);
    const lang = match && !PLAIN.includes(match[1]) ? match[1] : null;
    const langName = lang ? (LANGUAGE_NAMES[lang] || lang) : null;
    const regionName = langName ? `${langName} code sample` : 'Code sample';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.className = 'code-copy-btn';
    btn.setAttribute('aria-label', `Copy ${langName ? `${langName} code` : 'code'} to clipboard`);
    const flash = (text, message) => {
      btn.textContent = text;
      announce(message);
      setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
    };
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(codeEl.innerText).then(
        () => flash('Copied!', 'Code copied to clipboard'),
        () => flash('Failed', 'Copying failed; select the code and copy it manually'),
      );
    });

    // Scrollable code blocks must be reachable by keyboard.
    pre.setAttribute('tabindex', '0');
    pre.setAttribute('role', 'region');
    pre.setAttribute('aria-label', regionName);
    pre.insertAdjacentElement('afterend', btn);

    if (lang) {
      const label = document.createElement('span');
      label.className = 'code-lang';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = langName;
      btn.insertAdjacentElement('afterend', label);
    }
  });
})();
