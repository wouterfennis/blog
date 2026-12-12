// Post page extras, loaded by _layouts/post.html: "On this page" contents, heading anchors,
// callout styling for Note/Tip/Important/Warning blockquotes, and the reading-progress bar.
(() => {
  const content = document.querySelector('.post-content');
  if (!content) return;

  const bar = document.querySelector('.reading-progress__bar');
  const headings = Array.from(content.querySelectorAll('h2[id]'));
  const tocLinks = [];
  // A heading counts as the current section once its top passes this line (below the sticky header).
  const ACTIVE_OFFSET_PX = 120;

  // Table of contents: only for longer posts with at least three sections.
  if (headings.length >= 3) {
    const nav = document.createElement('nav');
    nav.className = 'toc is-ready';
    nav.setAttribute('aria-label', 'On this page');
    const title = document.createElement('p');
    title.className = 'toc__title';
    title.textContent = 'On this page';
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
    nav.append(title, list);
    document.querySelector('article.post').appendChild(nav);
  }

  // Heading anchors: a small link next to h2/h3 that appears on hover or keyboard focus.
  content.querySelectorAll('h2[id], h3[id]').forEach((h) => {
    const a = document.createElement('a');
    a.className = 'heading-anchor';
    a.href = `#${h.id}`;
    a.textContent = '#';
    a.setAttribute('aria-label', 'Link to this section');
    h.appendChild(a);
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
