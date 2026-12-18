// The pre-publish checks behind check-post.mjs, kept apart from the command line so they can be tested.
// checkPost takes a parsed post (readPost / parseFrontMatter), its file name without extension and the
// allowed categories, and returns { findings, warnings }: findings fail the check, warnings are advice.
import { asList, diagramText, mermaidBlocks } from './lib.mjs';

const MIN_TAGS = 4;
const MAX_TAGS = 8;
const MAX_DESCRIPTION = 160;
const MIN_FEATURE_ALT = 10;

/**
 * @typedef {object} Report
 * @property {string[]} findings Problems that fail the check.
 * @property {string[]} warnings Advice that does not fail the check.
 * @property {(message: string) => void} add Records a finding.
 * @property {(message: string) => void} warn Records a warning.
 */

/**
 * Creates an empty report that the checks write to.
 *
 * @returns {Report} The report.
 */
const createReport = () => {
  const findings = [];
  const warnings = [];
  return {
    findings,
    warnings,
    add: (message) => findings.push(message),
    warn: (message) => warnings.push(message),
  };
};

/**
 * Checks the fields every post needs: layout, title, a date that matches the file name, and an image.
 *
 * @param {object} fm The front matter.
 * @param {string} name The file name without extension (YYYY-MM-DD-slug).
 * @param {Report} report Where findings go.
 */
const checkBasics = (fm, name, report) => {
  if (fm.layout !== 'post') {
    report.add('front matter: layout must be "post"');
  }
  if (!fm.title) {
    report.add('front matter: title missing');
  }
  if (String(fm.date ?? '') !== name.slice(0, 10)) {
    report.add(`front matter: date "${fm.date}" does not match filename`);
  }
};

/**
 * Checks that the post has categories and that each one has a page in category/.
 *
 * @param {object} fm The front matter.
 * @param {string[]} allowed The allowed categories.
 * @param {Report} report Where findings go.
 */
const checkCategories = (fm, allowed, report) => {
  const categories = asList(fm.categories);
  if (!categories.length) {
    report.add('front matter: categories missing');
  }
  categories
    .filter((category) => !allowed.includes(category))
    .forEach((category) => report.add(`front matter: unknown category "${category}"`));
};

/**
 * Checks the number of tags and that each one is lowercase.
 *
 * @param {object} fm The front matter.
 * @param {Report} report Where findings go.
 */
const checkTags = (fm, report) => {
  const tags = asList(fm.tags).map(String);
  if (tags.length < MIN_TAGS || tags.length > MAX_TAGS) {
    report.add(`front matter: ${tags.length} tags (want ${MIN_TAGS}-${MAX_TAGS})`);
  }
  tags
    .filter((tag) => tag !== tag.toLowerCase())
    .forEach((tag) => report.add(`front matter: tag "${tag}" is not lowercase`));
};

/**
 * Checks that the description exists and fits in a search snippet.
 *
 * @param {object} fm The front matter.
 * @param {Report} report Where findings go.
 */
const checkDescription = (fm, report) => {
  if (!fm.description) {
    report.add('front matter: description missing');
  } else if (fm.description.length > MAX_DESCRIPTION) {
    report.add(`front matter: description is ${fm.description.length} chars (max ${MAX_DESCRIPTION})`);
  }
};

/**
 * Runs every front matter check, in the order the findings are reported.
 *
 * @param {object} fm The front matter.
 * @param {string} name The file name without extension.
 * @param {string[]} allowed The allowed categories.
 * @param {Report} report Where findings go.
 */
const checkFrontMatter = (fm, name, allowed, report) => {
  checkBasics(fm, name, report);
  checkCategories(fm, allowed, report);
  checkTags(fm, report);
  checkDescription(fm, report);
  if (!fm.image) {
    report.add('front matter: image missing');
  }
};

/**
 * Walks a post body line by line: code fences, coaching comments, images and the heading outline.
 * One method per kind of line; they share the scan state in the fields.
 */
class BodyScanner {
  inFence = false;
  fenceStart = 0;
  hasMermaid = false;
  previousLevel = 1;
  hasFeature = false;
  firstH2Seen = false;
  hasReferences = false;

  /**
   * Prepares a scan of one post.
   *
   * @param {string} name The file name without extension; alt text must not be just that.
   * @param {object} fm The front matter; its image may stay JPEG or PNG in the body.
   * @param {Report} report Where findings and warnings go.
   */
  constructor(name, fm, report) {
    this.name = name;
    this.fm = fm;
    this.report = report;
  }

  /**
   * Scans the whole body.
   *
   * @param {string} body The post body.
   * @returns {BodyScanner} The scanner, with the scan state filled in.
   */
  scan(body) {
    body.split('\n').forEach((line, index) => this.scanLine(line, index + 1));
    return this;
  }

  /**
   * Checks one line. Lines inside a code block are skipped, except the closing fence.
   *
   * @param {string} line The line.
   * @param {number} lineNumber Its 1-based number in the body.
   */
  scanLine(line, lineNumber) {
    const fence = line.match(/^\s*```(\S*)/);
    if (fence) {
      this.checkFence(fence[1], lineNumber);
      return;
    }
    if (this.inFence) {
      return;
    }
    // Coach mode leaves its review in the post; HTML comments still reach the page source, so none may ship.
    if (line.includes('<!-- COACH')) {
      this.report.add(`line ${lineNumber}: coaching comment left in the post (remove before publishing)`);
    }
    const image = line.match(/!\[([^\]]*)\]\(([^)]*)\)/);
    if (image) {
      this.checkImage(image[1].trim(), image[2], lineNumber);
    }
    // One whitespace character, then the rest: the text is trimmed anyway, and `\s+(.*)` could backtrack.
    const heading = line.match(/^(#{1,6})\s(.*)$/);
    if (heading) {
      this.checkHeading(heading[1].length, heading[2].trim(), lineNumber);
    }
  }

  /**
   * Opens or closes a code block; an opening fence needs a language.
   *
   * @param {string} language The identifier after the backticks; empty when there is none.
   * @param {number} lineNumber The line of the fence.
   */
  checkFence(language, lineNumber) {
    if (this.inFence) {
      this.inFence = false;
      return;
    }
    this.inFence = true;
    this.fenceStart = lineNumber;
    if (!language) {
      this.report.add(`line ${lineNumber}: code block without language`);
    }
    if (language === 'mermaid') {
      this.hasMermaid = true;
    }
  }

  /**
   * Checks an image: alt text, and either the feature image rules or the body image format.
   * The first image before the first ## heading is the feature image.
   *
   * @param {string} alt The alt text, trimmed.
   * @param {string} src The image source as written.
   * @param {number} lineNumber The line of the image.
   */
  checkImage(alt, src, lineNumber) {
    if (!alt) {
      this.report.add(`line ${lineNumber}: image without alt text`);
    }
    if (!this.firstH2Seen && !this.hasFeature) {
      this.checkFeatureImage(alt, src, lineNumber);
    } else {
      this.checkImageFormat(src, lineNumber);
    }
  }

  /**
   * Checks the feature image: alt text that describes it, and the relative_url filter.
   *
   * @param {string} alt The alt text, trimmed.
   * @param {string} src The image source as written.
   * @param {number} lineNumber The line of the image.
   */
  checkFeatureImage(alt, src, lineNumber) {
    this.hasFeature = true;
    if (/^(featured image|todo)\b/i.test(alt) || alt.includes(this.name)) {
      this.report.add(`line ${lineNumber}: feature alt text must describe what the image shows`);
    } else if (alt.length < MIN_FEATURE_ALT) {
      this.report.add(`line ${lineNumber}: feature alt text is too short to describe the image`);
    }
    if (!src.includes('relative_url')) {
      this.report.add(`line ${lineNumber}: feature image should use the relative_url filter`);
    }
  }

  /**
   * Checks that a body image is WebP, AVIF or SVG (npm run images:optimize converts them). Only the front
   * matter image stays JPEG or PNG, because it is also the social preview and not every network shows WebP
   * there; the feature image is that same file, so it is not checked here.
   *
   * @param {string} src The image source as written.
   * @param {number} lineNumber The line of the image.
   */
  checkImageFormat(src, lineNumber) {
    const path = src.match(/\/assets\/[^\s"')]+/)?.[0];
    if (path && /\.(png|jpe?g|gif)$/i.test(path) && path !== this.fm.image) {
      this.report.add(`line ${lineNumber}: use WebP, AVIF or SVG for images in the body (npm run images:optimize -- --min-kb 0 ${path.slice(1)})`);
    }
  }

  /**
   * Checks the heading outline (no H1, no skipped levels), notes a References section and warns about
   * headings that look like Title Case.
   *
   * @param {number} level The heading level, 1 to 6.
   * @param {string} text The heading text, trimmed.
   * @param {number} lineNumber The line of the heading.
   */
  checkHeading(level, text, lineNumber) {
    if (level === 1) {
      this.report.add(`line ${lineNumber}: H1 not allowed in body`);
    }
    if (level === 2) {
      this.firstH2Seen = true;
    }
    if (level > this.previousLevel + 1) {
      this.report.add(`line ${lineNumber}: heading level skipped (H${this.previousLevel} -> H${level})`);
    }
    this.previousLevel = level;
    if (level === 2 && /^references$/i.test(text)) {
      this.hasReferences = true;
    }
    const capitalised = text.split(/\s+/).slice(1).filter((word) => /^[A-Z][a-z]{2,}$/.test(word));
    if (capitalised.length >= 2) {
      this.report.warn(`line ${lineNumber}: heading may not be sentence-case (${capitalised.join(', ')}); ignore if proper nouns`);
    }
  }
}

/**
 * Checks what the scan found about the body as a whole: a closed last code block and a feature image.
 *
 * @param {BodyScanner} scan The finished scan.
 * @param {Report} report Where findings go.
 */
const checkBodyStructure = (scan, report) => {
  if (scan.inFence) {
    report.add(`line ${scan.fenceStart}: unclosed code block`);
  }
  if (!scan.hasFeature) {
    report.add('body: no feature image before first ## heading');
  }
};

/**
 * Checks that `mermaid: true` matches the body, and that every diagram has accTitle and accDescr:
 * the build turns diagrams into images, and those become their alt text.
 *
 * @param {object} fm The front matter.
 * @param {string} body The post body.
 * @param {boolean} hasMermaid Whether the scan found a mermaid code block.
 * @param {Report} report Where findings go.
 */
const checkDiagrams = (fm, body, hasMermaid, report) => {
  if (hasMermaid && fm.mermaid !== true) {
    report.add('front matter: body has mermaid block but mermaid: true is missing');
  }
  if (!hasMermaid && fm.mermaid === true) {
    report.add('front matter: mermaid: true set but body has no mermaid block');
  }
  mermaidBlocks(body).forEach((source, index) => {
    const { title, description } = diagramText(source);
    if (!title || !description) {
      report.add(`diagram ${index + 1}: add accTitle and accDescr (the image's text alternative)`);
    }
  });
};

/**
 * Checks that the post does not open with "In this post..." style phrasing.
 *
 * @param {string} body The post body.
 * @param {Report} report Where findings go.
 */
const checkOpening = (body, report) => {
  const first = body.split('\n').find((line) => line.trim());
  if (first && /^(in this (post|article)|this (post|article))\b/i.test(first.trim())) {
    report.add('opening: starts with "In this post..." style phrasing');
  }
};

/**
 * Runs every pre-publish check on one post.
 *
 * @param {{ fm: object, body: string, hasFrontMatter: boolean }} post The parsed post.
 * @param {string} name The file name without extension (YYYY-MM-DD-slug).
 * @param {string[]} allowed The allowed categories.
 * @returns {{ findings: string[], warnings: string[] }} Findings fail the check, warnings are advice.
 */
export function checkPost({ fm, body, hasFrontMatter }, name, allowed) {
  const report = createReport();
  if (!hasFrontMatter) {
    report.add('front matter: missing');
  }
  checkFrontMatter(fm, name, allowed, report);

  const scan = new BodyScanner(name, fm, report).scan(body);
  checkBodyStructure(scan, report);
  checkDiagrams(fm, body, scan.hasMermaid, report);
  if (!scan.hasReferences && !asList(fm.categories).includes('Scrum')) {
    report.add('body: no "## References" section (required for non-Scrum posts)');
  }
  checkOpening(body, report);

  return { findings: report.findings, warnings: report.warnings };
}
