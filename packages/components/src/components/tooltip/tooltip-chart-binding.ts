import { applyBinding } from './tooltip-binding.js';
import { syncContentPresentation } from './tooltip-content-presentation.js';
import {
  getAnchorReference,
  handleWrapper,
  syncDelegation,
  syncNativeTitle,
} from './tooltip-delegation.js';
import { isComposedAncestor, resolveTooltipElement } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import type { WarTooltipChartPoint } from './tooltip-integration.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { apply } from './tooltip-opening.js';
import { syncPositioning } from './tooltip-positioning-state.js';
import { syncText } from './tooltip-text-sync.js';

/** Executes delegateText for WarTooltip. @exception default-path */
export function getDelegateText(host: TooltipHost): string {
  const internals = getTooltipInternals(host);
  const source = internals.source;
  if ((!internals.delegateRoot && host.pattern !== 'field') || !source) return '';
  return (
    source.getAttribute('data-tooltip')?.trim() ||
    (host.pattern === 'table' ? (source.textContent?.trim() ?? '') : '')
  );
}

/** Handles chartPointer callback for WarTooltip. */
export function handleChartPointer(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  const source = internals.source;
  if (
    !source ||
    (event.pointerType === 'touch' && event.type !== 'pointerdown')
  )
    return;
  const bounds = source.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return;
  setPoint(host, 
    internals.rel.nearest(
      event.clientX - bounds.left,
      event.clientY - bounds.top,
      bounds,
    ),
  );
}

/** Handles chartFocus callback for WarTooltip. */
export function handleChartFocus(host: TooltipHost, event: FocusEvent): void {
  const marker = event
    .composedPath()
    .find(
      (target): target is HTMLElement =>
        target instanceof HTMLElement &&
        target.hasAttribute('data-war-tooltip-index'),
    );
  if (marker)
    setPoint(host, host.chartPoints[Number(marker.dataset.warTooltipIndex)]);
}

/** Executes setPoint for WarTooltip. */
export function setPoint(host: TooltipHost, point: WarTooltipChartPoint | undefined): void {
  const internals = getTooltipInternals(host);
  if (!point || internals.chartPoint === point) return;
  internals.chartPoint = point;
  syncText(host);
  if (internals.visible) syncPositioning(host);
}

/** Executes chartText for WarTooltip. @exception default-path */
export function getChartText(host: TooltipHost): string {
  const internals = getTooltipInternals(host);
  const point = host.pattern === 'chart' ? internals.chartPoint : undefined;
  const template = host.chartTemplate;
  if (!point) return '';
  return template
    ? internals.rel.guard('template', () => template(point), point.label)
    : point.label;
}

/** Executes resolveSource for WarTooltip. @exception default-path */
export function resolveSource(host: TooltipHost): HTMLElement | undefined {
  const internals = getTooltipInternals(host);
  if (internals.delegateRoot) {
    const source = internals.delegateSource;
    return source?.isConnected &&
      isComposedAncestor(internals.delegateRoot, source)
      ? source
      : undefined;
  }
  if (host.target !== null && host.target !== '')
    return resolveTooltipElement(host, host.target);
  const slot = handleWrapper(host)?.querySelector<HTMLSlotElement>('slot');
  const child = slot
    ?.assignedElements({ flatten: true })
    .find(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
  return (
    child ??
    (host.anchor instanceof HTMLElement
      ? resolveTooltipElement(host, host.anchor)
      : undefined)
  );
}

/** Handles onSlotChange callback for WarTooltip. */
export function handleSlotChange(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  if (!host.isConnected) return;
  syncDelegation(host);
  applyBinding(host);
  syncNativeTitle(host);
  syncText(host);
  syncContentPresentation(host);
  internals.layoutChanged();
}

/** Executes observeTarget for WarTooltip. @exception default-path */
export function syncTargetObserver(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.targetObserver?.disconnect();
  internals.targetObserver = undefined;
  if (!host.target && !(host.anchor instanceof HTMLElement) && !host.delegate)
    return;
  const observer = new MutationObserver(() => {
    syncDelegation(host);
    applyBinding(host);
    if (!getAnchorReference(host)) apply(host, false, 'target', true);
  });
  const root = host.getRootNode();
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['id'],
  });
  if (root !== host.ownerDocument)
    observer.observe(host.ownerDocument, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['id'],
    });
  internals.targetObserver = observer;
}
