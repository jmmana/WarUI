import type { PageFrame } from './viewer-render-internals.js';

/** Anything in a canvas layer that is not a bare picture, so a screen reader has something to read. */
const NOT_A_PICTURE = ':not(div, canvas, img.page-image), [role], [aria-label], [tabindex]';

/**
 * Hides from assistive technology only what is a picture. A page drawn as real DOM
 * (text, Markdown, a notice) is exposed, and its text layer is then hidden so that
 * nothing is read twice.
 */
export function syncPageExposure(frame: PageFrame): void {
  const canvas = frame.layers.get('canvas');
  const hasText = !!canvas?.textContent?.trim();
  if (canvas)
    setHidden(canvas, !hasText && !canvas.querySelector(NOT_A_PICTURE));
  const text = frame.layers.get('text');
  if (text) setHidden(text, hasText);
}

/** Sets or removes aria-hidden on a layer. */
function setHidden(layer: HTMLElement, hidden: boolean): void {
  if (hidden) layer.setAttribute('aria-hidden', 'true');
  else layer.removeAttribute('aria-hidden');
}
