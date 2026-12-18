// Post page extras, loaded by _layouts/post.html: the "On this page" contents list, heading anchors,
// callout styling for Note/Tip/Important/Warning blockquotes, and the reading-progress bar in browsers
// without CSS scroll-driven animations (the others animate it in _sass/components.scss).
(() => {
  const content = document.querySelector('.post-content');
  if (!content) {
    return;
  }

  const cssProgress = window.CSS?.supports?.('animation-timeline: view()');
  const bar = cssProgress ? null : document.querySelector('.reading-progress__bar');
  const headings = Array.from(content.querySelectorAll('h2[id]'));
  const CALLOUT_KINDS = new Set(['note', 'tip', 'important', 'warning']);
  // A heading counts as the current section once its top passes this line (below the sticky header).
  const ACTIVE_OFFSET_PX = 120;

  /**
   * Fills the contents list. _layouts/post.html renders the <nav class="toc"> shell at build time for posts
   * with at least three sections (no layout shift). Below 1100px it is a collapsed <details> before the
   * content; from 1100px CSS moves it to a fixed side column, where it is always open and the summary is
   * only a title, kept out of the tab order.
   *
   * @returns {HTMLAnchorElement[]} The links in the list, in heading order; empty without a list.
   */
  const buildContents = () => {
    const toc = document.querySelector('.toc');
    if (!toc || !headings.length) {
      return [];
    }
    const wide = window.matchMedia('(min-width: 1100px)');
    const details = toc.querySelector('details');
    const summary = toc.querySelector('summary');
    const list = toc.querySelector('.toc__list');
    const links = headings.map((heading) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      item.appendChild(link);
      list.appendChild(item);
      return link;
    });

    /**
     * Opens the list in the side column and takes the summary out of the tab order there.
     */
    const syncLayout = () => {
      details.open = wide.matches;
      summary.tabIndex = wide.matches ? -1 : 0;
    };
    summary.addEventListener('click', (event) => {
      if (wide.matches) {
        event.preventDefault();
      }
    });
    wide.addEventListener('change', syncLayout);
    syncLayout();
    toc.classList.add('is-ready');
    return links;
  };

  /**
   * Adds a small link after a heading that appears on hover or keyboard focus. It sits next to the heading
   * in a wrapper, not inside it, so the heading's accessible name stays clean.
   *
   * @param {HTMLHeadingElement} heading An h2 or h3 with an id.
   */
  const addAnchor = (heading) => {
    const wrap = document.createElement('div');
    wrap.className = 'heading-wrap';
    const anchor = document.createElement('a');
    anchor.className = 'heading-anchor';
    anchor.href = `#${heading.id}`;
    anchor.textContent = '#';
    anchor.setAttribute('aria-label', `Link to section: ${heading.textContent}`);
    heading.before(wrap);
    wrap.append(heading, anchor);
  };

  /**
   * Styles a blockquote as a callout when it starts with **Note**, **Tip**, **Important** or **Warning**
   * (optional colon).
   *
   * @param {HTMLQuoteElement} quote A blockquote in the post.
   */
  const markCallout = (quote) => {
    const lead = quote.querySelector('p > strong:first-child');
    if (lead?.parentElement !== quote.firstElementChild) {
      return;
    }
    const kind = lead.textContent.replace(/:$/, '').trim().toLowerCase();
    if (CALLOUT_KINDS.has(kind)) {
      quote.classList.add('callout', `callout--${kind}`);
    }
  };

  /**
   * Sets the reading-progress bar to how far the post has been scrolled.
   */
  const updateProgress = () => {
    const rect = content.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const done = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
    bar.style.transform = `scaleX(${done})`;
  };

  /**
   * Marks the contents link of the section being read with aria-current.
   *
   * @param {HTMLAnchorElement[]} links The contents links, in heading order.
   */
  const updateCurrentSection = (links) => {
    const current = headings.findLastIndex((heading) => heading.getBoundingClientRect().top <= ACTIVE_OFFSET_PX);
    links.forEach((link, index) => {
      if (index === current) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const contentsLinks = buildContents();
  content.querySelectorAll('h2[id], h3[id]').forEach(addAnchor);
  content.querySelectorAll('blockquote').forEach(markCallout);

  let ticking = false;
  /**
   * Updates the progress bar and the current section; runs at most once per animation frame.
   */
  const update = () => {
    ticking = false;
    if (bar) {
      updateProgress();
    }
    if (contentsLinks.length) {
      updateCurrentSection(contentsLinks);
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
