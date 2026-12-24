import { isDevMode } from '../../base/dev-warn.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Diagnostics from './features/diagnostics.js';
import type { SpinnerHost } from './spinner-host.js';
import { siblingsUpTo } from './spinner-overlay.js';
import { isSpinnerDevEnvironment } from './spinner-reliability.js';
import type { LayerMode } from './spinner-types.js';
import type { WarSpinner } from './war-spinner.js';
import { setPositioned, syncRect } from './spinner-button-anchor.js';
import { getLayerMode } from './spinner-visibility-requests.js';

/** Runs the development diagnostics, loading them on first use. */
export function emitUsage(host: SpinnerHost): void {
  if (!isSpinnerDevEnvironment()) return;
  const type = host.constructor as unknown as typeof WarSpinner;
  if (!type.development && !isDevMode() && !type.diagnosticsEnabled) return;
  const diagnostics = featureModule<typeof Diagnostics>(host, 'diagnostics');
  if (diagnostics) diagnostics.emitDiagnostics(host);
  else void loadFeature(host, 'diagnostics');
}

/** Executes resolveContainer for WarSpinner. */
export function resolveContainer(host: SpinnerHost, mode: LayerMode): Element | undefined {
  if (mode === 'fullscreen') return host.ownerDocument.body ?? undefined;
  if (mode === 'wrap') return host;
  const target = host.target;
  if (typeof Element !== 'undefined' && target instanceof Element) return target;
  if (typeof target === 'string' && target.trim() !== '') {
    try {
      const found = host.ownerDocument.querySelector(target.trim());
      if (found) return found;
    } catch {
      // An invalid selector falls back to the parent.
    }
  }
  return host.parentElement ?? undefined;
}

/** Computes usesRect for WarSpinner. */
export function hasRect(host: SpinnerHost): boolean {
  const mode = getLayerMode(host);
  if (mode !== 'overlay') return false;
  const container = resolveContainer(host, mode);
  return container !== undefined && container !== host.parentElement;
}

/** Executes coveredElements for WarSpinner. */
export function coveredElements(host: SpinnerHost, mode: LayerMode, container: Element | undefined): Element[] {
  const own = Array.from(host.children).filter(
    (child) => !child.hasAttribute('slot'),
  );
  if (mode === 'wrap' || !container || container === host) return own;
  if (!container.contains(host)) return [container];
  return [...siblingsUpTo(host, container), ...own];
}

/** Executes syncCover for WarSpinner. */
export function syncCover(host: SpinnerHost): void {
  const mode = getLayerMode(host);
  if (!host.presented || mode === undefined || !host.isConnected) {
    closeCover(host);
    return;
  }
  const container = resolveContainer(host, mode);
  const block = host.blockInteraction !== false;
  const covered = coveredElements(host, mode, container);
  const previous = host.coverState;
  if (
    previous &&
    previous.mode === mode &&
    previous.container === container &&
    previous.block === block &&
    previous.covered.length === covered.length &&
    previous.covered.every((element, index) => element === covered[index])
  )
    return;
  host.coverState = { mode, container, covered, block };
  setBusy(host, mode === 'wrap' ? undefined : container);
  const inFlow = mode === 'overlay' && container === host.parentElement;
  setPositioned(host, 
    inFlow && host.autoPositionParent !== false
      ? (container as HTMLElement)
      : undefined,
  );
  const layer = host.renderRoot.querySelector('.layer');
  if (layer) {
    const height =
      mode === 'overlay' && container
        ? (container.getBoundingClientRect?.().height ?? 0)
        : 0;
    layer.toggleAttribute('data-compact-overlay', height > 0 && height < 120);
  }
  syncRect(host, 
    mode === 'overlay' && container && container !== host.parentElement
      ? container
      : undefined,
  );
  if (block) host.inertScope.apply(covered, host.ownerDocument);
  else host.inertScope.release();
}

/** Releases the cover and optionally restores focus for WarSpinner. */
export function closeCover(host: SpinnerHost, restoreFocus = true): void {
  host.renderRoot
    .querySelector('.layer')
    ?.removeAttribute('data-compact-overlay');
  if (!host.coverState && !host.inertScope.active) return;
  host.coverState = undefined;
  host.inertScope.release(restoreFocus);
  setBusy(host, undefined);
  setPositioned(host, undefined);
  syncRect(host, undefined);
}

/** Executes setBusy for WarSpinner. */
export function setBusy(host: SpinnerHost, element: Element | undefined): void {
  if (host.busyTarget === element) return;
  if (host.busyTarget) {
    if (host.busyPrevious === null) host.busyTarget.removeAttribute('aria-busy');
    else host.busyTarget.setAttribute('aria-busy', host.busyPrevious);
  }
  host.busyTarget = element;
  if (element) {
    host.busyPrevious = element.getAttribute('aria-busy');
    element.setAttribute('aria-busy', 'true');
  }
}
