import { clamp } from '../../base/variants.js';
import { arrowMove } from './collapse-locale.js';
import { interactiveHeaderContent, copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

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

/** Executes syncTooltip for WarCollapse. */
export function syncTooltip(host: CollapseHost): void {
  const { hover, tooltip, focus } = host.tipState;
  if (!hover && !tooltip && !focus) host.tooltipDismissed = false;
  const fullHeader = host.usesHeaderTooltip;
  const hasContent = fullHeader
    ? Boolean(copy(host.hint)) ||
      host.shortenTitle(host.headerTitle) !== host.headerTitle ||
      Array.from(
        host.renderRoot.querySelectorAll<HTMLElement>('.title, .subtitle'),
      ).some((item) => item.scrollWidth > item.clientWidth)
    : Boolean(copy(host.tooltip));
  const shouldShow =
    (hover || tooltip || focus) && !host.tooltipDismissed && hasContent;
  if (!shouldShow || !fullHeader) {
    host.clock.clearTimeout(host.tooltipOpenTimer);
    host.tooltipOpenTimer = undefined;
    host.tooltipVisible = shouldShow;
  } else if (!host.tooltipVisible && host.tooltipOpenTimer === undefined) {
    host.tooltipOpenTimer = host.clock.setTimeout(
      () => {
        host.tooltipOpenTimer = undefined;
        host.tooltipVisible = true;
      },
      clamp(host.tooltipDelay, 0, 3000, 300),
    );
  }
}

/** Executes tipEnter for WarCollapse. */
export function tipEnter(host: CollapseHost, part: 'hover' | 'tooltip', event?: PointerEvent): void {
  if (event?.pointerType === 'touch') return;
  host.clock.clearTimeout(host.tooltipTimers.hover);
  host.clock.clearTimeout(host.tooltipTimers.tooltip);
  host.tipState[part] = true;
  host.tipState[part === 'tooltip' ? 'hover' : 'tooltip'] = false;
  host.syncTooltip();
}

/** Executes tipLeave for WarCollapse. */
export function tipLeave(host: CollapseHost, part: 'hover' | 'tooltip'): void {
  host.clock.clearTimeout(host.tooltipTimers[part]);
  // A short grace period lets the pointer travel onto the tooltip.
  host.tooltipTimers[part] = host.clock.setTimeout(() => {
    host.tipState[part] = false;
    host.syncTooltip();
  }, 150);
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

/** Handles onPointerEnter callback for WarCollapse. */
export function onPointerEnter(host: CollapseHost, event: PointerEvent): void {
  host.clock.clearTimeout(host.hoverTimer);
  if (host.trigger === 'hover' && event.pointerType === 'mouse') {
    host.hoverTimer = host.clock.setTimeout(
      () => {
        void host.request(true, 'hover');
      },
      clamp(host.enterDelay, 0, 3000, 100),
    );
  }
}

/** Handles onPointerLeave callback for WarCollapse. */
export function onPointerLeave(host: CollapseHost, event: PointerEvent): void {
  host.clock.clearTimeout(host.hoverTimer);
  if (
    host.trigger === 'hover' &&
    event.pointerType === 'mouse' &&
    !host.matches(':focus-within')
  ) {
    host.hoverTimer = host.clock.setTimeout(
      () => {
        void host.request(false, 'hover');
      },
      clamp(host.leaveDelay, 0, 3000, 150),
    );
  }
}

/** Handles onFocus callback for WarCollapse. */
export function onFocus(host: CollapseHost, event: FocusEvent): void {
  const path = event.composedPath();
  if (
    host.openOnFocus === true &&
    (path.includes(host.triggerButton!) ||
      !path.some(
        (entry) =>
          entry instanceof Element && entry.getAttribute('part') === 'header',
      ))
  )
    void host.request(true, 'focus');
}

/** Handles onPointerDown callback for WarCollapse. */
export function onPointerDown(host: CollapseHost, event: PointerEvent): void {
  host.outsidePointer =
    host.closeOnOutside === true && !event.composedPath().includes(host)
      ? event.pointerId
      : undefined;
}

/** Handles onPointerUp callback for WarCollapse. */
export function onPointerUp(host: CollapseHost, event: PointerEvent): void {
  if (
    host.outsidePointer !== undefined &&
    host.outsidePointer === event.pointerId &&
    !event.composedPath().includes(host)
  ) {
    void host.request(false, 'outside');
  }
  host.outsidePointer = undefined;
}
