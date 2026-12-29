import type { PageFrame } from './viewer-render-internals.js';

/** Anything in a canvas layer that is not a bare picture, so a screen reader has something to read. */
const NOT_A_PICTURE = ':not(div, canvas, img.page-image), [role], [aria-label], [tabindex]';

/** Elements a keyboard can reach; they must never sit in a hidden part. */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [controls], [contenteditable]';

/**
 * Hides from assistive technology only what is a picture. A page drawn as real DOM
 * (text, Markdown, a notice) is exposed, and its text layer is then hidden so that
 * nothing is read twice. A picture with a few words drawn over it (a label, a
 * watermark) keeps its text layer, which holds the text of the whole page.
 */
export function syncPageExposure(frame: PageFrame): void {
  const canvas = frame.layers.get('canvas');
  const text = frame.layers.get('text');
  const hasText = !!canvas?.textContent?.trim();
  const hasPicture = !!canvas?.querySelector('canvas, img.page-image');
  if (canvas) {
    const bare = !hasText && !canvas.querySelector(NOT_A_PICTURE);
    const covered = hasPicture && !!text?.textContent?.trim();
    setHidden(canvas, bare || (covered && !canvas.querySelector(FOCUSABLE)));
  }
  if (text) setHidden(text, hasText && !hasPicture);
}

/** Sets or removes aria-hidden on a layer. */
function setHidden(layer: HTMLElement, hidden: boolean): void {
  if (hidden) layer.setAttribute('aria-hidden', 'true');
  else layer.removeAttribute('aria-hidden');
}
