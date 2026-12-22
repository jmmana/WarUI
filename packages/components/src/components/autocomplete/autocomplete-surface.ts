/** Code that only places an open list on screen; loaded on the first sign of use. */
import type { AutocompleteHost } from './autocomplete-host.js';
import { getOverlayAncestor } from './autocomplete-machine-plugins.js';
import { computePopupPlacement, applyFixedPosition, applyPlacementState } from './autocomplete-reposition.js';

/** Places the open list: top layer, fixed position, flip, shift and fit. */
export function applyReposition(host: AutocompleteHost): void {
  const list = host.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
  const base = host.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!list || !base || !host.open) return;
  const { a, boundary, result } = computePopupPlacement(host, list, base);
  const portalled = host.presentation === 'dropdown' && isPortalActive(host);
  syncTopLayer(host, list, portalled);
  const fixed =
    host.presentation === 'dropdown' &&
    (portalled ||
      host.positionStrategy === 'fixed' ||
      (host.positionStrategy === 'auto' && hasTransformedAncestor(host)));  applyFixedPosition(host, list, a, result, fixed);
  applyPlacementState(host, a, boundary, result);
}

/** Whether the list has to leave its ancestors. */
function isPortalActive(host: AutocompleteHost): boolean {
  if (host.portal === 'body') return true;
  if (host.portal !== 'auto') return false;
  return Boolean(getOverlayAncestor(host)) || hasTransformedAncestor(host);
}

/** Puts the list in the top layer, or takes it out. */
export function syncTopLayer(host: AutocompleteHost, list: HTMLElement, on: boolean): void {
  const el = list as HTMLElement & {
    showPopover?: () => void;
    hidePopover?: () => void;
  };
  if (typeof el.showPopover !== 'function') return;
  try {
    if (on && !list.matches(':popover-open')) {
      list.setAttribute('popover', 'manual');
      el.showPopover();
    } else if (!on && list.hasAttribute('popover')) {
      if (list.matches(':popover-open')) el.hidePopover?.();
      list.removeAttribute('popover');
    }
  } catch {
    /* selector or popover unsupported: stay inline */
  }
}

/** Whether an ancestor traps fixed positioning. */
function hasTransformedAncestor(host: AutocompleteHost): boolean {
  for (
    let el: Element | null = host.parentElement;
    el;
    el = el.parentElement
  ) {
    const cs = getComputedStyle(el);
    if (cs.transform !== 'none' || cs.contain.includes('paint')) return true;
  }
  return false;
}
