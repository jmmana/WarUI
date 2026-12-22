import { getAnchorReference, handlePanel } from './tooltip-delegation.js';
import type { TooltipHost } from './tooltip-host.js';
import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { apply, applyOpenRequest } from './tooltip-opening.js';
import { syncText } from './tooltip-text-sync.js';
import type { WarTooltipType } from './tooltip-types.js';

/** Executes effectiveType for WarTooltip. @exception default-path */
export function getEffectiveType(host: TooltipHost): WarTooltipType {
  const internals = getTooltipInternals(host);
  if (
    host.pattern === 'field' &&
    internals.source?.getAttribute('aria-invalid') === 'true'
  )
    return 'error';
  return ['default', 'info', 'success', 'warning', 'error'].includes(
    host.type,
  )
    ? host.type
    : 'default';
}

/** Executes requireTruncation for WarTooltip. @exception default-path */
export function isTruncationRequired(host: TooltipHost): boolean {
  const internals = getTooltipInternals(host);
  return (
    host.onlyWhenTruncated ||
    host.pattern === 'ellipsis' ||
    (host.pattern === 'table' &&
      internals.source?.hasAttribute('data-tooltip-overflow') === true)
  );
}

/** Executes truncated for WarTooltip. */
export function isTruncated(host: TooltipHost): boolean {
  const internals = getTooltipInternals(host);
  const source = internals.source;
  return (
    !!source &&
    (source.scrollWidth > source.clientWidth ||
      source.scrollHeight > source.clientHeight)
  );
}

/** Handles layoutChanged callback for WarTooltip. */
export function handleLayoutChange(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  if (!isTruncationRequired(host)) return;
  syncText(host);
  if (!isTruncated(host)) applyOpenRequest(host, false, 'truncation');
  else if (internals.overTrigger || internals.focused)
    applyOpenRequest(host, true, internals.focused ? 'focus' : 'hover');
}

/** Executes startPositioning for WarTooltip. */
export function syncPositioning(host: TooltipHost, enter = false): void {
  const internals = getTooltipInternals(host);
  const natural = handlePanel(host);
  if (!natural) return;
  internals.position.start(
    {
      natural,
      anchor: () => getAnchorReference(host),
      visible: () => internals.visible,
      missing: () => {
        apply(host, false, 'target', true);
      },
      dismiss: () => applyOpenRequest(host, false, 'collision'),
      scroll: internals.scroll,
      enter: internals.enterTip,
      leave: internals.leaveTip,
      positioned: (position) => {
        const previous = internals.positionDetail;
        if (
          previous?.x === position.x &&
          previous.y === position.y &&
          previous.placement === position.placement &&
          previous.middleware.join() === position.middleware.join()
        )
          return;
        internals.positionDetail = position;
        if (host.debug) host.requestUpdate();
        queueMicrotask(() => {
          if (internals.visible && internals.positionDetail === position)
            host.emit<WarTooltipPositionDetail>('position', {
              ...position,
              middleware: [...position.middleware],
            });
        });
      },
    },
    enter,
  );
}
