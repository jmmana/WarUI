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
