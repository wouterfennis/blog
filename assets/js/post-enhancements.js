// Post page extras, loaded by _layouts/post.html: the "On this page" contents list, heading anchors,
// callout styling for Note/Tip/Important/Warning blockquotes, and the reading-progress bar.
(() => {
  const content = document.querySelector('.post-content');
  if (!content) return;

  const bar = document.querySelector('.reading-progress__bar');
  const headings = Array.from(content.querySelectorAll('h2[id]'));
  const tocLinks = [];
  // A heading counts as the current section once its top passes this line (below the sticky header).
  const ACTIVE_OFFSET_PX = 120;

  // Contents list: only for longer posts with at least three sections. It sits right before the
  // content (DOM and reading order) as a collapsible <details>; from 1100px CSS moves it to a fixed
  // side column, where it is always open.
  if (headings.length >= 3) {
    const wide = window.matchMedia('(min-width: 1100px)');
    const nav = document.createElement('nav');
    nav.className = 'toc';
    nav.setAttribute('aria-label', 'Contents');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.className = 'toc__title';
    summary.textContent = 'On this page';
    const list = document.createElement('ul');
    list.className = 'toc__list';
    headings.forEach((h) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.textContent = h.textContent;
      li.appendChild(a);
      list.appendChild(li);
      tocLinks.push(a);
    });
    details.append(summary, list);
    nav.appendChild(details);
    content.before(nav);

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
  const calloutKinds = ['note', 'tip', 'important', 'warning'];
  content.querySelectorAll('blockquote').forEach((q) => {
    const lead = q.querySelector('p > strong:first-child');
    if (!lead || lead.parentElement !== q.firstElementChild) return;
    const kind = lead.textContent.replace(/:$/, '').trim().toLowerCase();
    if (calloutKinds.includes(kind)) q.classList.add('callout', `callout--${kind}`);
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
