import type { WarDockManager } from '../war-dock-manager.js';

/**
 * Sends `war-pane-content-resize` once for each pane whose size changed, when
 * no change has come for `paneContentResizeDebounce` milliseconds.
 */
export function syncContent(host: WarDockManager) {
  const sizes = new Map<string, string>();
  let timer = 0;
  const measure = (isQuiet: boolean): void => {
    const groups = host.renderRoot.querySelectorAll('[role=tabpanel]');
    for (const panel of groups) {
      const slot = panel.querySelector('slot');
      const rect = panel.getBoundingClientRect();
      if (!slot || (!rect.width && !rect.height)) continue;
      const size = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
      const before = sizes.get(slot.name);
      sizes.set(slot.name, size);
      if (isQuiet || before === undefined || before === size) continue;
      host.dispatchEvent(
        new CustomEvent('war-pane-content-resize', {
          bubbles: true,
          composed: true,
          detail: {
            paneId: slot.name,
            width: rect.width,
            height: rect.height,
          },
        }),
      );
    }
  };
  const view = host.ownerDocument.defaultView;
  return {
    /** Something may have changed size: wait for it to settle. */
    record(): void {
      if (!view) return;
      if (!sizes.size) measure(true);
      view.clearTimeout(timer);
      const settle = (): void => {
        // Panes still moving: their size is not the final one.
        if (host.renderRoot.querySelector('.cell[style*="transition"]'))
          timer = view.setTimeout(settle, host.paneContentResizeDebounce);
        else measure(false);
      };
      timer = view.setTimeout(settle, host.paneContentResizeDebounce);
    },
    stop(): void {
      view?.clearTimeout(timer);
    },
  };
}
