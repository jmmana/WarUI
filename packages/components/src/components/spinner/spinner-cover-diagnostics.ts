import { devWarn,isDevMode } from '../../base/dev-warn.js';
import { contrastRatio } from './spinner-a11y.js';
import type { SpinnerHost } from './spinner-host.js';
import { siblingsUpTo } from './spinner-overlay.js';
import type { WarSpinnerDiagnosticsEventDetail } from './spinner-reliability.js';
import { isSpinnerDevEnvironment,validateSpinnerConfig } from './spinner-reliability.js';
import type { LayerMode } from './spinner-types.js';
import type { WarSpinner } from './war-spinner.js';
import { setPositioned, syncRect } from './spinner-button-anchor.js';
import { resolvedMode, getLayerMode } from './spinner-visibility-requests.js';

/** Executes warnUsage for WarSpinner. */
export function emitUsage(host: SpinnerHost): void {
  if (!isSpinnerDevEnvironment()) return;
  const devOn = (host.constructor as unknown as typeof WarSpinner).development || isDevMode();
  const diagOn = (host.constructor as unknown as typeof WarSpinner).diagnosticsEnabled;
  if (!devOn && !diagOn) return;
  const record = (code: string, message: string): void => {
    if (host.warned.has(code)) return;
    host.warned.add(code);
    host.diagnosticMessages.push(message);
    if (devOn) devWarn('war-spinner', message, true);
    if (diagOn) {
      host.emit<WarSpinnerDiagnosticsEventDetail>('spinner-diagnostics', {
        code,
        message,
        warnings: [...host.diagnosticMessages],
      });
    }
  };
  const findings = validateSpinnerConfig({
    type: host.type,
    mode: resolvedMode(host),
    size: host.size,
    value: host.value,
    hasValueAttr: host.hasAttribute('value'),
    determinate: host.determinate,
    blockInteraction: host.blockInteraction,
    hasBlockInteractionAttr: host.hasAttribute('block-interaction'),
    stallTimeoutMs: host.stallTimeoutMs,
    hasStallTimeoutAttr: host.hasAttribute('stall-timeout-ms'),
    decorative: host.decorative,
    cancelable: host.cancelable,
    announce: host.announce,
    roleMode: host.roleMode,
  });
  for (const finding of findings) {
    record(finding.code, finding.message);
  }
  const hasExplicitLabel =
    (host.hasAttribute('label') && host.label.trim() !== '') ||
    (!host.hasAttribute('label') && host.label.trim() !== '' && host.label !== 'Loading') ||
    Boolean(host.userAriaLabel?.trim()) ||
    Boolean(host.ariaLabelledby?.trim()) ||
    host.resolvedOutcome !== undefined ||
    host.stageInfo !== undefined;
  if (!host.decorative && host.roleMode !== 'none' && !host.wrapped && !hasExplicitLabel)
    record('missing-label', 'standalone spinner has no explicit label; set `label`, `aria-label`, `aria-labelledby`, or `decorative`.');
  warnLowContrast(host, record);
}

/** Executes warnLowContrast for WarSpinner. */
export function warnLowContrast(host: SpinnerHost, once: (key: string, message: string) => void): void {
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const hostStyle = view.getComputedStyle(host);
  const labelColor =
    hostStyle.getPropertyValue('--war-spinner-label-color').trim() ||
    (host.renderRoot.querySelector('.label')
      ? view.getComputedStyle(host.renderRoot.querySelector('.label') as Element).color
      : '');
  const surfaceBg =
    hostStyle.getPropertyValue('--war-spinner-backdrop-color').trim() ||
    host.backdropColor?.trim() ||
    (host.parentElement
      ? view.getComputedStyle(host.parentElement).backgroundColor
      : '');
  const labelRatio = contrastRatio(labelColor, surfaceBg);
  if (labelRatio !== undefined && labelRatio < 4.5) {
    once(
      'low-contrast-label',
      `custom label contrast (${labelRatio.toFixed(2)}:1) is below the 4.5:1 WCAG AA minimum.`,
    );
  }
  const indicatorColor = hostStyle.getPropertyValue('--war-spinner-color').trim();
  const indicatorRatio = contrastRatio(indicatorColor, surfaceBg);
  if (indicatorRatio !== undefined && indicatorRatio < 3) {
    once(
      'low-contrast-indicator',
      `custom indicator contrast (${indicatorRatio.toFixed(2)}:1) is below the 3:1 WCAG AA minimum.`,
    );
  }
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
