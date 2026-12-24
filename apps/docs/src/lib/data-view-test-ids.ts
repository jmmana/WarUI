import type { WarDataView } from '@warlockcode/warui';

/** The selector a test would use for a test ID. */
export const getTestIdSelector = (id: string): string =>
  `[data-testid="${id}"]`;

/** Draws the label of every test ID; the overlay is hidden from assistive technology. */
function renderLabels(element: WarDataView, overlay: HTMLElement): void {
  const origin = overlay.getBoundingClientRect();
  const nodes = element.shadowRoot?.querySelectorAll('[data-testid]') ?? [];
  overlay.replaceChildren(
    ...[...nodes].map((node) => {
      const box = node.getBoundingClientRect();
      const label = overlay.ownerDocument.createElement('span');
      label.textContent = node.getAttribute('data-testid');
      label.style.cssText = `position:absolute;left:${box.left - origin.left}px;top:${box.top - origin.top}px;font:10px monospace;background:Canvas;color:CanvasText;border:1px solid`;
      return label;
    }),
  );
}

/** Highlights the test IDs of a list and copies the selector of the element clicked. */
export function highlightTestIds(
  element: WarDataView,
  shown: boolean,
  log: (message: string) => void,
): void {
  const doc = element.ownerDocument;
  const overlay = doc.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:relative;height:0;pointer-events:none';
  element.before(overlay);
  if (shown) {
    const draw = () => renderLabels(element, overlay);
    const watcher = new MutationObserver(draw);
    void element.updateComplete.then(() => {
      if (!element.shadowRoot) return;
      watcher.observe(element.shadowRoot, {
        attributes: true,
        childList: true,
        subtree: true,
      });
      draw();
    });
  }
  element.addEventListener('click', (event) => {
    const target = event
      .composedPath()
      .find(
        (node): node is Element =>
          node instanceof Element && node.hasAttribute('data-testid'),
      );
    if (!target) return;
    const selector = getTestIdSelector(target.getAttribute('data-testid')!);
    void navigator.clipboard?.writeText(selector).catch(() => undefined);
    log(`Copied ${selector}`);
  });
}
