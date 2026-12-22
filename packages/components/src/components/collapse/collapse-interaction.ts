import type * as options from './features/options.js';
import { clamp } from '../../base/variants.js';
import { arrowMove } from './collapse-locale.js';
import { interactiveHeaderContent, copy } from './collapse-constants.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { CollapseHost } from './collapse-host.js';

/** Handles onKeydown callback for WarCollapse. */
export function onKeydown(host: CollapseHost, event: KeyboardEvent): void {
  if (
    event.isComposing ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return;
  const onTrigger = event.composedPath()[0] === host.triggerButton;
  if (onTrigger && (event.key === 'Enter' || event.key === ' ')) {
    // A held key must not flicker the panel.
    if (event.repeat) event.preventDefault();
    else
      host.emit('key', {
        key: event.key === ' ' ? 'Space' : event.key,
        action: 'toggle',
      });
    return;
  }
  const move = onTrigger ? arrowMove(event.key, host.direction) : undefined;
  if (move) {
    host.emit('navigate', { key: event.key, move });
    return;
  }
  if (event.key !== 'Escape') return;
  if (host.tooltipVisible) {
    host.tooltipDismissed = true;
    host.syncTooltip();
    host.emit('key', { key: 'Escape', action: 'dismiss-tooltip' });
    event.preventDefault();
    event.stopPropagation();
  } else if (host.open === true && host.disabled !== true) {
    host.emit('key', { key: 'Escape', action: 'close' });
    event.stopPropagation();
    void host.request(false, 'keyboard');
  }
}

/** Computes usesHeaderTooltip for WarCollapse. */
export function usesHeaderTooltip(host: CollapseHost): boolean {
  return host.headerTooltip === true && !copy(host.tooltip);
}

/** Whether a tooltip can show, so its code is worth running. */
const hasTooltip = (host: CollapseHost): boolean =>
  host.headerTooltip === true || Boolean(copy(host.tooltip));

/** Hides the tooltip at once, or lets the tooltip feature decide when to show it. */
export function syncTooltip(host: CollapseHost): void {
  if (hasTooltip(host))
    return handleFeatureCall<typeof options>(host, 'options', (feature) => feature.syncTooltip(host, { clamp, copy }));
  host.clock.clearTimeout(host.tooltipOpenTimer);
  host.tooltipOpenTimer = undefined;
  host.tooltipVisible = false;
}

/** Forwards a pointer entering the header or the tooltip to the tooltip feature. */
export function setTipEntered(host: CollapseHost, part: 'hover' | 'tooltip', event?: PointerEvent): void {
  if (hasTooltip(host))
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.setTipEntered(host, part, event));
}

/** Forwards a pointer leaving the header or the tooltip to the tooltip feature. */
export function setTipLeft(host: CollapseHost, part: 'hover' | 'tooltip'): void {
  if (hasTooltip(host))
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.setTipLeft(host, part));
}

/** Handles onTriggerFocus callback for WarCollapse. */
export function onTriggerFocus(host: CollapseHost): void {
  host.tipState.focus = host.showOnFocus !== false;
  host.syncTooltip();
}

/** Handles onTriggerBlur callback for WarCollapse. */
export function onTriggerBlur(host: CollapseHost): void {
  host.tipState.focus = false;
  host.syncTooltip();
}

/** Handles onTrigger callback for WarCollapse. */
export function onTrigger(host: CollapseHost): void {
  void host.request(host.open !== true, 'trigger');
}

/** Handles onHeaderClick callback for WarCollapse. */
export function onHeaderClick(host: CollapseHost, event: MouseEvent): void {
  if (
    (host.triggerArea === 'icon' && host.icon !== 'none') ||
    event.defaultPrevented
  )
    return;
  for (const target of event.composedPath()) {
    if (target === event.currentTarget) break;
    if (
      target instanceof Element &&
      target.matches(
        `${interactiveHeaderContent}, slot[name=actions], [part=actions], [part=tooltip]`,
      )
    )
      return;
  }
  host.onTrigger();
}

/** Opens a hover panel once the trigger feature has loaded. */
export function handlePointerEnter(host: CollapseHost, event: PointerEvent): void {
  if (host.trigger === 'hover')
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handlePointerEnter(host, event, clamp));
}

/** Closes a hover panel once the trigger feature has loaded. */
export function handlePointerLeave(host: CollapseHost, event: PointerEvent): void {
  if (host.trigger === 'hover')
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handlePointerLeave(host, event, clamp));
}

/** Opens on focus once the trigger feature has loaded. */
export function handleFocus(host: CollapseHost, event: FocusEvent): void {
  if (host.openOnFocus !== true) return;
  const focus = getEventCopy(event);
  handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handleFocus(host, focus));
}

/** The parts of an event that are unreadable after it has been dispatched. */
function getEventCopy<T extends Event & { pointerId?: number }>(event: T): T {
  const path = event.composedPath();
  const { pointerId } = event;
  return { pointerId, composedPath: () => path } as unknown as T;
}

/** Records a press for the trigger feature, waiting for it when it is still loading. */
export function handlePointerDown(host: CollapseHost, event: PointerEvent): void {
  if (host.closeOnOutside !== true) return;
  const press = getEventCopy(event);
  handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handlePointerDown(host, press));
}

/** Passes the release on, in order with the press it belongs to. */
export function handlePointerUp(host: CollapseHost, event: PointerEvent): void {
  if (host.closeOnOutside !== true) return;
  const release = getEventCopy(event);
  handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handlePointerUp(host, release));
}

// Former names, kept public at this path.
export {
  setTipEntered as tipEnter,
  setTipLeft as tipLeave,
  handlePointerEnter as onPointerEnter,
  handlePointerLeave as onPointerLeave,
  handleFocus as onFocus,
  handlePointerDown as onPointerDown,
  handlePointerUp as onPointerUp,
};
