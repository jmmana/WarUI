/** Styles for the light DOM of a war-form: they must live in its root. */
import type { CSSResult } from 'lit';

const added = new WeakMap<Node, Set<CSSResult>>();

/** Adds a sheet, once, to the document or shadow root that holds the host. */
export function setRootStyles(host: HTMLElement, styles: CSSResult): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const holder = 'head' in root ? root.head : root;
  if (!holder || !('querySelector' in root)) return;
  let done = added.get(root);
  if (!done) added.set(root, (done = new Set()));
  const sheet = styles.styleSheet;
  if (sheet && 'adoptedStyleSheets' in root) {
    if (!root.adoptedStyleSheets.includes(sheet))
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } else if (!done.has(styles)) {
    const element = host.ownerDocument.createElement('style');
    element.textContent = styles.cssText;
    holder.append(element);
  }
  done.add(styles);
}
