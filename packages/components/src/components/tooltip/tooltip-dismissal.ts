import { getAnchorReference, handlePanel } from './tooltip-delegation.js';
import { isComposedAncestor } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import { tooltipAncestor } from './tooltip-integration.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { stepTarget } from './tooltip-locale.js';
import { applyDelayClear, hasDismissal, applyOpenRequest } from './tooltip-opening.js';
import { applyPressEnd } from './tooltip-pointer.js';
import type { WarTooltipCause } from './tooltip-types.js';

/** Executes moveFocus for WarTooltip. */
export function applyFocusMove(host: TooltipHost, event: KeyboardEvent): void {
  const panel = handlePanel(host);
  const active =
    host.shadowRoot?.activeElement ?? host.ownerDocument.activeElement;
  const items = [
    ...(panel?.querySelectorAll<HTMLElement>('[data-more]:not([hidden])') ??
      []),
    ...(panel
      ?.querySelector<HTMLSlotElement>('slot[name=actions]')
      ?.assignedElements({ flatten: true })
      .filter((node): node is HTMLElement =>
        node.matches('button, a[href], [role="button"]'),
      ) ?? []),
  ];
  const current = items.findIndex(
    (item) => item === active || (!!active && item.contains(active)),
  );
  const target = stepTarget(
    items,
    current,
    event.key,
    host.currentDirection(),
  );
  if (!target) return;
  event.preventDefault();
  target.focus();
}

/** Executes overlay for WarTooltip. @exception default-path */
export function handleOverlay(host: TooltipHost): HTMLElement | undefined {
  const internals = getTooltipInternals(host);
  return tooltipAncestor(
    internals.source ?? host,
    (element): element is HTMLElement =>
      element instanceof HTMLElement && element.matches('dialog, [popover]'),
  );
}

/** Handles key callback for WarTooltip. */
export function handleKeydown(host: TooltipHost, event: KeyboardEvent): void {
  const internals = getTooltipInternals(host);
  if (
    event.defaultPrevented ||
    event.key !== 'Escape' ||
    event.repeat ||
    !hasDismissal(host, 'escape')
  )
    return;
  const overlay = handleOverlay(host);
  if (overlay && internals.visible) {
    const currentOverlay = event
      .composedPath()
      .find(
        (target) =>
          target instanceof HTMLElement &&
          target.matches('dialog, [popover]'),
      );
    if (currentOverlay !== overlay) return;
    event.preventDefault();
    event.stopPropagation();
  }
  applyDismiss(host, 'escape');
}

/** Handles scroll callback for WarTooltip. */
export function handleScroll(host: TooltipHost, event: Event): void {
  if (!hasDismissal(host, 'scroll')) return;
  const target = event.target;
  const source = getAnchorReference(host);
  if (
    target &&
    (target === host.ownerDocument.defaultView ||
      target === host.ownerDocument ||
      (source instanceof HTMLElement && isComposedAncestor(target, source)) ||
      (!!source &&
        'contextElement' in source &&
        !!source.contextElement &&
        isComposedAncestor(target, source.contextElement)))
  )
    applyDismiss(host, 'scroll');
}

/** Executes dismiss for WarTooltip. */
export function applyDismiss(host: TooltipHost, cause: WarTooltipCause): void {
  const internals = getTooltipInternals(host);
  applyDelayClear(host);
  applyPressEnd(host, false);
  internals.pinned = internals.focused = internals.overTrigger = internals.overTip = false;
  applyOpenRequest(host, false, cause);
  if (host.interactive && cause === 'escape') internals.source?.focus();
}
