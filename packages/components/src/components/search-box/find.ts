/** Searching inside the page: highlight matches in a region or filter a list of items. */

type HighlightRegistry = {
  set(name: string, value: unknown): void;
  delete(name: string): void;
};
const registry = (doc: Document): HighlightRegistry | undefined =>
  (
    doc.defaultView?.CSS as unknown as
      { highlights?: HighlightRegistry } | undefined
  )?.highlights;

export interface FindResult {
  ranges: Range[];
}

/** Finds every occurrence of the query in the text of `root` and paints it with the CSS Highlight API. */
export function findInRoot(
  root: Element,
  query: string,
  active = 0,
): FindResult {
  const doc = root.ownerDocument;
  const ranges: Range[] = [];
  const needle = query.trim().toLowerCase();
  if (needle) {
    const walker = doc.createTreeWalker(root, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = (node.nodeValue ?? '').toLowerCase();
      for (
        let at = text.indexOf(needle);
        at >= 0;
        at = text.indexOf(needle, at + needle.length)
      ) {
        const range = doc.createRange();
        range.setStart(node, at);
        range.setEnd(node, at + needle.length);
        ranges.push(range);
      }
    }
  }
  paintFind(doc, ranges, active);
  return { ranges };
}

/** Repaints the highlights, marking the active match. */
export function paintFind(
  doc: Document,
  ranges: readonly Range[],
  active: number,
): void {
  const highlights = registry(doc);
  const Highlight = (
    doc.defaultView as unknown as {
      Highlight?: new (...ranges: Range[]) => unknown;
    } | null
  )?.Highlight;
  if (!highlights || !Highlight) return;
  if (ranges.length) {
    highlights.set('war-find', new Highlight(...ranges));
    const current = ranges[active];
    if (current) highlights.set('war-find-active', new Highlight(current));
  } else {
    highlights.delete('war-find');
    highlights.delete('war-find-active');
  }
}

/** Clears painted highlights. */
export function clearFind(doc: Document): void {
  paintFind(doc, [], 0);
}

/** Shows only the items whose text contains the query; returns how many are visible. */
export function filterItems(
  doc: Document,
  selector: string,
  query: string,
): number {
  const needle = query.trim().toLowerCase();
  let visible = 0;
  for (const item of doc.querySelectorAll<HTMLElement>(selector)) {
    const match =
      !needle || (item.textContent ?? '').toLowerCase().includes(needle);
    item.hidden = !match;
    if (match) visible++;
  }
  return visible;
}

const styled = new WeakSet<Document>();

/** Adds the page-level styles of the find highlight once, using system colours. */
export function ensureHighlightStyles(doc: Document): void {
  if (styled.has(doc)) return;
  styled.add(doc);
  const Sheet = doc.defaultView?.CSSStyleSheet;
  if (!Sheet || !('replaceSync' in Sheet.prototype)) return;
  const sheet = new Sheet();
  sheet.replaceSync(
    '::highlight(war-find){background:Mark;color:MarkText}::highlight(war-find-active){background:Highlight;color:HighlightText}',
  );
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
}
