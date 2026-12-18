// Larger view for build-time Mermaid diagrams (<figure class="diagram"> from _plugins/mermaid_diagrams.rb),
// loaded by _layouts/post.html on posts with `mermaid: true`. Each diagram becomes a button that opens the
// native <dialog id="diagram-viewer">: showModal() traps focus and closes on Escape, and focus goes back
// to the diagram afterwards. Without JavaScript the diagrams are plain images.
(() => {
  const viewer = document.getElementById('diagram-viewer');
  if (!viewer?.showModal) {
    return;
  }
  const viewerBody = viewer.querySelector('.diagram-viewer__body');
  let opener = null;

  /**
   * Opens the dialog with copies of a diagram's images. The copies load eagerly, because the dialog
   * is visible straight away.
   *
   * @param {HTMLButtonElement} button The diagram button that was clicked; it gets focus back on close.
   * @param {HTMLImageElement[]} images The light and dark images of the diagram.
   */
  const openViewer = (button, images) => {
    opener = button;
    viewerBody.replaceChildren(...images.map((image) => {
      const copy = image.cloneNode();
      copy.removeAttribute('loading');
      return copy;
    }));
    viewer.showModal();
  };

  /**
   * Wraps a diagram's images in a button that opens the larger view. The visible images keep their
   * alt text; a visually hidden prefix tells what the button does.
   *
   * @param {HTMLElement} figure A <figure class="diagram">.
   */
  const makeOpenable = (figure) => {
    const images = [...figure.querySelectorAll(':scope > .diagram__img')];
    if (!images.length) {
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'diagram__open';
    const prefix = document.createElement('span');
    prefix.className = 'visually-hidden';
    prefix.textContent = 'Open larger view: ';
    images[0].before(button);
    button.append(prefix, ...images);
    button.addEventListener('click', () => openViewer(button, images));
  };

  document.querySelectorAll('.diagram').forEach(makeOpenable);

  viewer.querySelector('.diagram-viewer__close').addEventListener('click', () => viewer.close());
  // A click on the backdrop lands on the dialog element itself.
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) {
      viewer.close();
    }
  });
  viewer.addEventListener('close', () => {
    viewerBody.replaceChildren();
    opener?.focus();
    opener = null;
  });
})();
