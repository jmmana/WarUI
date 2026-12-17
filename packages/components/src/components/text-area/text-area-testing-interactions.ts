import type { WarTextArea } from './war-text-area.js';
import type { WarTextAreaInteraction } from './text-area-testing-helpers.js';

/** Focuses the element and dispatches the focus event. */
export function applyFocusInteraction(element: WarTextArea) {
  element.focus();
  const ta = element.shadowRoot?.querySelector('textarea');
  ta?.dispatchEvent(new FocusEvent('focus', { bubbles: true, composed: true }));
}

/** Blurs the textarea and dispatches the blur event. */
export function applyBlurInteraction(element: WarTextArea) {
  const ta = element.shadowRoot?.querySelector('textarea');
  if (ta) {
    ta.blur();
    ta.dispatchEvent(new FocusEvent('blur', { bubbles: true, composed: true }));
  }
}

/** Clicks the popup option whose label matches the request. */
export function applyOptionInteraction(
  action: { type: "select-option"; label: string; },
  element: WarTextArea,
) {
  const target = action.label.trim().toLowerCase();
  const portalRoot = element.getPortalElement?.()?.shadowRoot;
  const roots = [element.shadowRoot, portalRoot].filter(
    (r): r is ShadowRoot => Boolean(r)
  );
  let matched: HTMLElement | undefined;
  for (const root of roots) {
    const options = root.querySelectorAll<HTMLElement>(
      '[role="option"], [role="menuitem"]'
    );
    matched = Array.from(options).find((opt) => (opt.textContent ?? '').toLowerCase().includes(target)
    );
    if (matched) break;
  }
  if (!matched) {
    throw new Error(
      `interactWithTextArea: no popup option matching "${action.label}"`
    );
  }
  matched.click();
}

/** Dispatches the requested key press on the textarea. */
export function applyKeyInteraction(
  element: WarTextArea,
  action: { type: "key"; key: string; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; altKey?: boolean; },
) {
  const ta = element.shadowRoot?.querySelector('textarea') ?? element;
  ta.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: action.key,
      ctrlKey: Boolean(action.ctrlKey),
      metaKey: Boolean(action.metaKey),
      shiftKey: Boolean(action.shiftKey),
      altKey: Boolean(action.altKey),
      bubbles: true,
      composed: true,
      cancelable: true,
    })
  );
}
