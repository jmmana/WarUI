/** The painted layer over the text area: numbers, colours, active line and marks. */
import type { CodeEditorHost } from '../code-editor-bridge.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getCaretRect, revealPosition } from '../code-editor-view-geometry.js';
import { paintLayer, type PaintCache } from '../code-editor-view-paint.js';
export { codeEditorViewStyles as styles } from '../code-editor-view-styles.js';

/** Paints whenever the editor changes, scrolls or is resized. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const cache: PaintCache = { text: '', lines: [] };
  const paint = (): void => paintLayer(host, cache);
  let observer: ResizeObserver | undefined;
  let watched: Element | null = null;
  const watch = (): void => {
    const input = host.bridge.input();
    if (!input || input === watched) return;
    watched = input;
    input.addEventListener('scroll', paint, { passive: true });
    if (typeof ResizeObserver !== 'function') return;
    observer ??= new ResizeObserver(paint);
    observer.observe(input);
  };
  host.bridge.painters.add(paint);
  host.bridge.caretRect = () => getCaretRect(host);
  host.bridge.reveal = (line, column) => revealPosition(host, line, column);
  return {
    hostUpdated: () => {
      watch();
      paint();
    },
    hostDisconnected: () => {
      observer?.disconnect();
      watched?.removeEventListener('scroll', paint);
      watched = null;
    },
    hostConnected: () => host.requestUpdate(),
  };
}
