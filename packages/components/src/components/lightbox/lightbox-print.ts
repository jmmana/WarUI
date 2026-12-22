/** The hidden frame that is printed; loaded when printing is asked for. */
import type { LightboxHost } from './lightbox-host.js';

/** Builds the frame with the slides to print, prints it and removes it. */
export function renderPrintFrame(host: LightboxHost): void {
  const view = host.ownerDocument.defaultView;
  const frame = host.ownerDocument.createElement('iframe');
  frame.style.cssText =
    'position:fixed;inline-size:0;block-size:0;border:0';
  host.ownerDocument.body.append(frame);
  const doc = frame.contentDocument;
  if (!doc || !view) {
    frame.remove();
    return;
  }
  const indexes =
    host.printLayout === 'sheet'
      ? host.slides.map((_, i) => i)
      : [host.index];
  for (const i of indexes) {
    const figure = doc.createElement('figure');
    const image = doc.createElement('img');
    image.src = host.source(i);
    image.alt = host.name(i);
    image.style.maxWidth = host.printLayout === 'sheet' ? '30%' : '100%';
    const caption = doc.createElement('figcaption');
    caption.textContent = host.name(i);
    figure.append(image, caption);
    doc.body.append(figure);
  }
  host.later(
    'print',
    () => {
      frame.contentWindow?.print?.();
      frame.remove();
    },
    300,
  );
}
