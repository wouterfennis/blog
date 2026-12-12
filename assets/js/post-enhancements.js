// Post page extras, loaded by _layouts/post.html: the "On this page" contents list, heading anchors,
// callout styling for Note/Tip/Important/Warning blockquotes, and the reading-progress bar in browsers
// without CSS scroll-driven animations (the others animate it in _sass/components.scss).
(() => {
  const content = document.querySelector('.post-content');
  if (!content) return;

  const cssProgress = window.CSS?.supports?.('animation-timeline: view()');
  const bar = cssProgress ? null : document.querySelector('.reading-progress__bar');
  const headings = Array.from(content.querySelectorAll('h2[id]'));
  const tocLinks = [];
  // A heading counts as the current section once its top passes this line (below the sticky header).
  const ACTIVE_OFFSET_PX = 120;

  // Contents list: _layouts/post.html renders the <nav class="toc"> shell at build time for posts with at
  // least three sections (no layout shift); this fills the list. Below 1100px it is a collapsed <details>
  // before the content; from 1100px CSS moves it to a fixed side column, where it is always open.
  const toc = document.querySelector('.toc');
  if (toc && headings.length) {
    const wide = window.matchMedia('(min-width: 1100px)');
    const details = toc.querySelector('details');
    const summary = toc.querySelector('summary');
    const list = toc.querySelector('.toc__list');
    headings.forEach((h) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.textContent = h.textContent;
      li.appendChild(a);
      list.appendChild(li);
      tocLinks.push(a);
    });

    // In the side column the summary is only a title: keep the list open and out of the tab order.
    const syncLayout = () => {
      details.open = wide.matches;
      summary.tabIndex = wide.matches ? -1 : 0;
    };
    summary.addEventListener('click', (e) => {
      if (wide.matches) e.preventDefault();
    });
    wide.addEventListener('change', syncLayout);
    syncLayout();
    toc.classList.add('is-ready');
  }

  // Heading anchors: a small link after each h2/h3 that appears on hover or keyboard focus.
  // It sits next to the heading in a wrapper, not inside it, so the heading's accessible name stays clean.
  content.querySelectorAll('h2[id], h3[id]').forEach((h) => {
    const wrap = document.createElement('div');
    wrap.className = 'heading-wrap';
    const a = document.createElement('a');
    a.className = 'heading-anchor';
    a.href = `#${h.id}`;
    a.textContent = '#';
    a.setAttribute('aria-label', `Link to section: ${h.textContent}`);
    h.before(wrap);
    wrap.append(h, a);
  });

  // Callouts: a blockquote that starts with **Note**, **Tip**, **Important** or **Warning** (optional colon).
  const calloutKinds = new Set(['note', 'tip', 'important', 'warning']);
  content.querySelectorAll('blockquote').forEach((q) => {
    const lead = q.querySelector('p > strong:first-child');
    if (lead?.parentElement !== q.firstElementChild) return;
    const kind = lead.textContent.replace(/:$/, '').trim().toLowerCase();
    if (calloutKinds.has(kind)) q.classList.add('callout', `callout--${kind}`);
  });

  let ticking = false;

  const update = () => {
    ticking = false;
    if (bar) {
      const rect = content.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const done = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
      bar.style.transform = `scaleX(${done})`;
    }
    if (tocLinks.length) {
      let current = -1;
      headings.forEach((h, i) => {
        if (h.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) current = i;
      });
      tocLinks.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
