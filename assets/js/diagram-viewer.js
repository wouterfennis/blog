// Larger view for build-time Mermaid diagrams (<figure class="diagram"> from _plugins/mermaid_diagrams.rb),
// loaded by _layouts/post.html on posts with `mermaid: true`. Each diagram becomes a button that opens the
// native <dialog id="diagram-viewer">: showModal() traps focus and closes on Escape, and focus goes back
// to the diagram afterwards. Without JavaScript the diagrams are plain images.
(() => {
  const viewer = document.getElementById('diagram-viewer');
  if (!viewer?.showModal) return;
  const body = viewer.querySelector('.diagram-viewer__body');
  let opener = null;

  document.querySelectorAll('.diagram').forEach((figure) => {
    const imgs = [...figure.querySelectorAll(':scope > .diagram__img')];
    if (!imgs.length) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diagram__open';
    // The visible images keep their alt text; the prefix tells what the button does.
    const prefix = document.createElement('span');
    prefix.className = 'visually-hidden';
    prefix.textContent = 'Open larger view: ';
    imgs[0].before(btn);
    btn.append(prefix, ...imgs);

    btn.addEventListener('click', () => {
      opener = btn;
      body.replaceChildren(...imgs.map((img) => {
        const copy = img.cloneNode();
        copy.removeAttribute('loading');
        return copy;
      }));
      viewer.showModal();
    });
  });

  viewer.querySelector('.diagram-viewer__close').addEventListener('click', () => viewer.close());
  // A click on the backdrop lands on the dialog element itself.
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    body.replaceChildren();
    opener?.focus();
    opener = null;
  });
})();
