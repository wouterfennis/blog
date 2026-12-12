const modal = document.getElementById('mermaid-modal');
const modalBody = document.getElementById('mermaid-modal-body');
const closeBtn = document.getElementById('mermaid-modal-close');
let opener = null;

function openModal(diagram) {
  opener = diagram;
  modalBody.innerHTML = diagram.innerHTML;
  modal.classList.add('open');
  closeBtn.focus();
}

function closeModal() {
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modalBody.innerHTML = '';
  if (opener) opener.focus();
  opener = null;
}

document.querySelectorAll('.mermaid').forEach(diagram => {
  // Diagrams open in a larger viewer, so they must be reachable and operable by keyboard too.
  diagram.setAttribute('tabindex', '0');
  diagram.setAttribute('role', 'button');
  diagram.setAttribute('aria-label', 'Open diagram in a larger view');
  diagram.addEventListener('click', () => openModal(diagram));
  diagram.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(diagram);
    }
  });
});

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  // The close button is the only focusable element in the dialog: keep focus inside it.
  if (e.key === 'Tab') {
    e.preventDefault();
    closeBtn.focus();
  }
});
