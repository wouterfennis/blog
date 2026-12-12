// Code block helpers for posts, loaded by _layouts/post.html:
// a Copy button, a language label from the fenced block's identifier and keyboard access to scrollable blocks.
document.querySelectorAll('pre > code').forEach((codeEl) => {
  // Mermaid blocks are replaced by rendered diagrams, so a copy button would be left dangling.
  if (codeEl.classList.contains('language-mermaid')) return;
  const pre = codeEl.parentElement;

  const btn = document.createElement('button');
  btn.textContent = 'Copy';
  btn.className = 'code-copy-btn';
  btn.setAttribute('aria-label', 'Copy code to clipboard');
  const flash = (text) => {
    btn.textContent = text;
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  };
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(codeEl.innerText).then(() => flash('Copied!'), () => flash('Failed'));
  });

  // Scrollable code blocks must be reachable by keyboard.
  pre.setAttribute('tabindex', '0');
  pre.setAttribute('role', 'region');
  pre.setAttribute('aria-label', 'Code sample');
  pre.insertAdjacentElement('afterend', btn);

  // Language label from the fenced block's identifier (language-csharp, language-yaml, ...).
  const match = /language-([\w+#-]+)/.exec(codeEl.className);
  if (match && !['plaintext', 'text'].includes(match[1])) {
    const label = document.createElement('span');
    label.className = 'code-lang';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = match[1];
    btn.insertAdjacentElement('afterend', label);
  }
});
