/**
 * The mode of the dashboard a panel's content is in. The content stays mounted
 * across modes, so it reads this instead of being made again.
 */
import type { Mode } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardModeContext {
  /** Read at once; `view` outside a dashboard. */
  readonly mode: Mode;
  /** Stops calling `onChange`. */
  close(): void;
}

/** The closest dashboard around a node, through shadow roots. */
function getDashboard(node: Node): WarDashboardLayout | null {
  let at: Node | null = node;
  while (at) {
    if ((at as Element).localName === 'war-dashboard-layout')
      return at as WarDashboardLayout;
    at = at.parentNode ?? (at as ShadowRoot).host ?? null;
  }
  return null;
}

/**
 * For content inside a panel, once it is in the page: the mode now, and a call
 * each time it changes.
 *
 * @example
 * const context = handleDashboardMode(widget, (mode) => widget.draw(mode));
 */
export function handleDashboardMode(
  node: Node,
  onChange?: (mode: Mode) => void,
): DashboardModeContext {
  const host = getDashboard(node);
  const abort = new AbortController();
  let last: Mode = host?.mode ?? 'view';
  host?.addEventListener(
    'war-edit-mode-change',
    (event) => {
      // Not the one of a dashboard nested in a panel.
      if (event.target !== host || host.mode === last) return;
      last = host.mode;
      onChange?.(last);
    },
    { signal: abort.signal },
  );
  return {
    get mode() {
      return host?.mode ?? 'view';
    },
    close: () => abort.abort(),
  };
}
