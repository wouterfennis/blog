// Mermaid diagrams for posts with `mermaid: true`, loaded as a module by _layouts/post.html.
// 1. Turns ```mermaid code blocks into <pre class="mermaid"> and renders them in the current theme.
// 2. Re-renders them when the header toggle fires `themechange` (assets/js/theme-toggle.js).
// 3. Opens a diagram in a larger viewer (#mermaid-modal in post.html) on click, Enter or Space.
// The Mermaid version is pinned in _data/mermaid.yml and passed in via the modal's data-mermaid-src.
const modal = document.getElementById('mermaid-modal');
const modalBody = document.getElementById('mermaid-modal-body');
const closeBtn = document.getElementById('mermaid-modal-close');

// Replace the code blocks synchronously, before the library download, so nothing flashes as code.
const diagrams = Array.from(document.querySelectorAll('code.language-mermaid')).map((code) => {
  const diagram = document.createElement('pre');
  diagram.className = 'mermaid';
  diagram.textContent = code.textContent;
  diagram.dataset.source = code.textContent;
  code.parentElement.replaceWith(diagram);
  return diagram;
});

// ---- Larger viewer -------------------------------------------------------------------------
let opener = null;

const openModal = (diagram) => {
  opener = diagram;
  modalBody.innerHTML = diagram.innerHTML;
  modal.classList.add('open');
  closeBtn.focus();
};

const closeModal = () => {
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modalBody.innerHTML = '';
  opener?.focus();
  opener = null;
};

diagrams.forEach((diagram) => {
  // Diagrams open in a larger viewer, so they must be reachable and operable by keyboard too.
  diagram.setAttribute('tabindex', '0');
  diagram.setAttribute('role', 'button');
  diagram.setAttribute('aria-label', 'Open diagram in a larger view');
  diagram.addEventListener('click', () => openModal(diagram));
  diagram.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(diagram);
    }
  });
});

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  // The close button is the only focusable element in the dialog: keep focus inside it.
  if (e.key === 'Tab') {
    e.preventDefault();
    closeBtn.focus();
  }
});

// ---- Rendering -----------------------------------------------------------------------------
const currentTheme = () => document.documentElement.getAttribute('data-theme')
  || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const mermaidTheme = () => (currentTheme() === 'dark' ? 'dark' : 'default');

const { default: mermaid } = await import(modal.dataset.mermaidSrc);
mermaid.initialize({ startOnLoad: false, theme: mermaidTheme() });
await mermaid.run({ nodes: diagrams });

// Re-render the diagrams in the matching theme when the header toggle is used.
document.addEventListener('themechange', async () => {
  diagrams.forEach((diagram) => {
    diagram.removeAttribute('data-processed');
    diagram.textContent = diagram.dataset.source;
  });
  mermaid.initialize({ startOnLoad: false, theme: mermaidTheme() });
  await mermaid.run({ nodes: diagrams });
});
