/** The painted layer over the text area: numbers, colours, active line and marks. */
import { getBridge } from '../code-editor-shared.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getCaretRect, applyReveal } from '../code-editor-view-geometry.js';
import { renderLayer, type PaintCache } from '../code-editor-view-paint.js';
export { codeEditorViewStyles as styles } from '../code-editor-view-styles.js';

/** Paints whenever the editor changes, scrolls or is resized. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const cache: PaintCache = { text: '', lines: [] };
  const paint = (): void => renderLayer(host, cache);
  let observer: ResizeObserver | undefined;
  let watched: Element | null = null;
  const watch = (): void => {
    const input = getBridge(host).input();
    if (!input || input === watched) return;
    watched = input;
    input.addEventListener('scroll', paint, { passive: true });
    for (const type of ['keyup', 'pointerup', 'selectionchange'])
      input.addEventListener(type, paint);
    if (typeof ResizeObserver !== 'function') return;
    observer ??= new ResizeObserver(paint);
    observer.observe(input);
  };
  getBridge(host).painters.add(paint);
  getBridge(host).caretRect = () => getCaretRect(host);
  getBridge(host).reveal = (line, column) => applyReveal(host, line, column);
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
