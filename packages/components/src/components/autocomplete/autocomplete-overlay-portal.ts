import type { AutocompleteHost } from './autocomplete-host.js';
import { getOverlayAncestor } from './autocomplete-machine-plugins.js';

/** Executes isOverlay for WarAutocomplete. */
export function isOverlay(host: AutocompleteHost, el: Element): boolean {
  return el.matches(
    'dialog, [role=dialog], [role=alertdialog], [aria-modal=true], war-dialog, war-drawer, war-modal, war-sheet',
  );
}

/** Executes getPortalContext for WarAutocomplete. */
export function getPortalContext(host: AutocompleteHost): { kind: 'document' | 'shadow-root' | 'iframe'; root: Node; } {
  const root = host.getRootNode();
  if (root instanceof ShadowRoot) return { kind: 'shadow-root', root };
  const win = host.ownerDocument.defaultView;
  const inFrame = Boolean(win && win.frameElement);
  return { kind: inFrame ? 'iframe' : 'document', root };
}

/** Computes isPortalActive for WarAutocomplete. */
export function isPortalActive(host: AutocompleteHost): boolean {
  if (host.portal === 'body') return true;
  if (host.portal !== 'auto') return false;
  return Boolean(getOverlayAncestor(host)) || hasTransformedAncestor(host);
}

/** Executes syncTopLayer for WarAutocomplete. */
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

/** Executes hasTransformedAncestor for WarAutocomplete. */
export function hasTransformedAncestor(host: AutocompleteHost): boolean {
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

/** Executes syncPresentation for WarAutocomplete. */
export function syncPresentation(host: AutocompleteHost): void {
  if (host.presentationLockWhileOpen && host.isSheetOpen) return;
  const narrow = window.innerWidth <= host.mobileBreakpoint;
  const next =
    host.presentationMode === 'auto'
      ? narrow
        ? 'sheet'
        : 'dropdown'
      : host.presentationMode === 'popup'
        ? 'dropdown'
        : host.presentationMode;
  if (next === host.presentation) return;
  host.presentation = next;
  host.setAttribute('data-presentation', next);
  host.emit('presentation-change', { presentation: next });
  host.requestUpdate();
}

/** Executes applyBindViewport for WarAutocomplete. */
export function applyBindViewport(host: AutocompleteHost): void {
  const vv = typeof visualViewport === 'undefined' ? null : visualViewport;
  if (!vv || host.isViewportBound) return;
  host.isViewportBound = true;
  const update = (): void => {
    const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    host.style.setProperty('--war-keyboard-inset', `${inset}px`);
    host.emit('viewport-change', { inset });
    if (host.open) host.reposition();
  };
  vv.addEventListener('resize', update);
  host.viewportOff = () => {
    vv.removeEventListener('resize', update);
    host.isViewportBound = false;
  };
  update();
}
