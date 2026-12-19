import type { OverlayHost } from './features.js';
import { html } from 'lit';

export function trapFocus(h: OverlayHost, event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !h.modalLike) return;
  const items = [
    ...(h.shadowRoot?.querySelectorAll<HTMLElement>(
      '.overlay [tabindex="0"], .overlay input, .overlay button',
    ) ?? []),
  ].filter((n) => !n.hasAttribute('disabled'));
  if (!items.length) return;
  const active = h.shadowRoot?.activeElement as HTMLElement | null;
  const first = items[0]!,
    last = items[items.length - 1]!;
  if (event.shiftKey && (active === first || !active)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}



export function grab(h: OverlayHost) {
  return html`<div
    class="grab"
    data-grab
    @pointerdown=${(event: PointerEvent) => {
      if (h.dismissOnSwipe)
        h.swipeStart = { id: event.pointerId, y: event.clientY };
    }}
    @pointerup=${(event: PointerEvent) => {
      const start = h.swipeStart;
      h.swipeStart = undefined;
      if (start && event.clientY - start.y > 40) h.requestOpen(false, 'escape');
    }}
    @pointercancel=${() => {
      h.swipeStart = undefined;
    }}
  >
    <button
      type="button"
      data-action="close"
      aria-label="Close color picker"
      @click=${() => h.requestOpen(false, 'escape')}
    ></button>
  </div>`;
}



export function inertOff(h: OverlayHost): void {
  for (const child of h.inerted) child.removeAttribute('inert');
  h.inerted = [];
}


export function inert(h: OverlayHost): void {
  const body = h.ownerDocument.body;
  if (h.modalLike && h.isOpen) {
    if (h.inerted.length) return;
    for (const child of Array.from(body.children) as HTMLElement[]) {
      if (child.contains(h) || child.hasAttribute('inert')) continue;
      child.setAttribute('inert', '');
      h.inerted.push(child);
    }
  } else {
    for (const child of h.inerted) child.removeAttribute('inert');
    h.inerted = [];
  }
}
