/**
 * One parsed `CSSStyleSheet` per `Document`, shared by every `<war-skeleton>` Shadow Root.
 * Nothing here ever creates a `<style>` element, so a strict `style-src 'self'` policy holds.
 */

interface StyleSource {
  cssText?: string;
  cssRules?: ArrayLike<{ cssText: string }>;
}

const sheets = new WeakMap<Document, CSSStyleSheet>();

/** Text of, run by the default mount. @exception default-path */
function textOf(styles: readonly unknown[]): string {
  return styles
    .map((style) => {
      const source = style as StyleSource;
      if (typeof source.cssText === 'string') return source.cssText;
      return Array.from(source.cssRules ?? [], (rule) => rule.cssText).join('');
    })
    .join('\n');
}

/** Cached sheet of a document, or `undefined` when constructable sheets are unavailable. @exception default-path */
export function sharedSheetFor(
  doc: Document,
  styles: readonly unknown[],
): CSSStyleSheet | undefined {
  const cached = sheets.get(doc);
  if (cached) return cached;
  const Sheet = doc.defaultView?.CSSStyleSheet ?? globalThis.CSSStyleSheet;
  if (typeof Sheet !== 'function') return undefined;
  try {
    const sheet = new Sheet();
    sheet.replaceSync(textOf(styles));
    sheets.set(doc, sheet);
    return sheet;
  } catch {
    return undefined;
  }
}

/**
 * Adopts the shared sheet of `doc` into `root`; returns false when the engine cannot
 * adopt constructable sheets, so the caller keeps the framework's own fallback.
 * @exception default-path
 */
export function adoptSharedSheet(
  root: ShadowRoot,
  doc: Document,
  styles: readonly unknown[],
): boolean {
  if (!Array.isArray(root.adoptedStyleSheets)) return false;
  const sheet = sharedSheetFor(doc, styles);
  if (!sheet) return false;
  try {
    root.adoptedStyleSheets = [sheet];
  } catch {
    return false;
  }
  return true;
}
