import type { MultiSelectPointerType, MultiSelectGesture } from './ms-pointer.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectIsTap } from './ms-mobile.js';
import { multiSelectAutoScrollSpeed, multiSelectExceededSlop, multiSelectIsInsidePress, multiSelectPointerType, multiSelectSupportsHover, multiSelectTouchTarget } from './ms-pointer.js';
import { getOptionOnTap, getReplaceSelectionOnAltClick, setRangeOnShiftClick, toggleOnModifierClick } from './multi-select-click-modifiers.js';
import { setOpen } from './multi-select-open-state.js';
import { renderTo } from './multi-select-virtual-scroll.js';

/** Executes onOptionPointerDown for WarMultiSelect. */
export function onOptionPointerDown(host: MultiSelectHost, event: PointerEvent, option: OptionItem<unknown>,): void {
  host.lastPointerType = multiSelectPointerType(event.pointerType);
  host.suppressClick = false;
  host.downAt = { x: event.clientX, y: event.clientY };
  if (host.locked || option.disabled) return;
  if (host.lastPointerType === 'touch') {
    if (host.longPressSelect && !host.selectionMode) {
      host.longPress.ms = host.longPressMs;
      host.longPress.start(() => {
        host.selectionMode = true;
        host.suppressClick = true;
        host.toggle(option);
      });
    }
    return;
  }
  if (
    host.dragSelect &&
    event.button === 0 &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    const selected = host.model.has(host.optionModel.committedOf(option));
    host.drag = {
      start: host.results.indexOf(option),
      state: !selected,
      snapshot: [...host.model.values],
      painted: new Map(),
      moved: false,
    };
  }
}

/** Executes onOptionPointerMove for WarMultiSelect. */
export function handleOptionPointerMove(host: MultiSelectHost, event: PointerEvent, option: OptionItem<unknown>,): void {
  const type = multiSelectPointerType(event.pointerType);
  host.lastPointerType = type;
  const index = host.results.indexOf(option);
  if (type === 'touch') {
    if (
      multiSelectExceededSlop(
        host.downAt,
        { x: event.clientX, y: event.clientY },
        host.touchSlop,
      )
    )
      host.longPress.cancel();
    return;
  }
  if (host.drag && (event.buttons & 1) === 1) {
    if (index !== host.drag.start) host.drag.moved = true;
    if (host.drag.moved) renderTo(host, index);
    return;
  }
  if (!multiSelectSupportsHover(type) || option.disabled) return;
  // a scroll moves options under a still pointer; only real movement changes the active option
  if (event.clientX === host.hoverAt.x && event.clientY === host.hoverAt.y)
    return;
  host.hoverAt = { x: event.clientX, y: event.clientY };
  if (index !== host.tracker.index) {
    host.tracker.setActiveIndex(index);
    host.requestUpdate();
  }
}

/** Executes onOptionClick for WarMultiSelect. */
export function handleOptionClick(host: MultiSelectHost, event: MouseEvent, option: OptionItem<unknown>): void {
  if (host.suppressClick) {
    host.suppressClick = false;
    return;
  }
  if (
    host.lastPointerType === 'touch' &&
    multiSelectExceededSlop(
      host.downAt,
      { x: event.clientX, y: event.clientY },
      host.touchSlop,
    )
  )
    return;
  if (host.locked || option.disabled) return;
  const index = host.results.indexOf(option);
  const committed = host.optionModel.committedOf(option);
  const selected = host.model.has(committed);
  if (event.altKey) {
    getReplaceSelectionOnAltClick(host, option, index, committed);
    return;
  }
  if (event.shiftKey && host.rangeAnchor >= 0) {
    setRangeOnShiftClick(host, option, index);
    return;
  }
  if (event.ctrlKey || event.metaKey) {
    toggleOnModifierClick(host, option, index, selected);
    return;
  }
  if (
    host.lastPointerType === 'touch' &&
    host.longPressSelect &&
    !host.selectionMode
  ) {
    getOptionOnTap(host, option, committed);
    return;
  }
  if (!pointerAllowed(host, option, 'click', !selected)) return;
  host.rangeAnchor = index;
  host.toggle(option);
}

/** Computes pointerType for WarMultiSelect. */
export function pointerType(host: MultiSelectHost): MultiSelectPointerType {
  return host.lastPointerType;
}

/** Computes touchLifted for WarMultiSelect. */
export function touchLifted(host: MultiSelectHost): number {
  return host.touchLift;
}

/** Executes liftTag for WarMultiSelect. */
export function liftTag(host: MultiSelectHost, index: number): boolean {
  if (!host.reorderable || index < 0 || index >= host.model.values.length)
    return false;
  host.touchLift = index;
  host.requestUpdate();
  return true;
}

/** Executes dropLifted for WarMultiSelect. */
export function dropLifted(host: MultiSelectHost, x: number | undefined, commit = true): boolean {
  host.touchTimer.cancel();
  const from = host.touchLift;
  host.touchLift = -1;
  host.requestUpdate();
  if (from < 0 || !commit || x === undefined) return false;
  const chips = [...host.renderRoot.querySelectorAll('[part~=chip]')];
  const to = multiSelectTouchTarget(
    chips.map((c) => {
      const r = c.getBoundingClientRect();
      return { left: r.left, right: r.right };
    }),
    x,
  );
  return to >= 0 && to !== from ? host.moveValue(from, to) : false;
}

/** Executes touchMove for WarMultiSelect. */
export function touchMove(host: MultiSelectHost, e: PointerEvent): void {
  host.lastTouchX = e.clientX;
  // Moving before pickup cancels it so the strip scrolls normally.
  if (host.touchLift < 0 && host.touchTimer.pending) {
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6)
      host.touchTimer.cancel();
  }
}

/** Executes touchEnd for WarMultiSelect. */
export function touchEnd(host: MultiSelectHost, commit: boolean): void {
  host.touchTimer.cancel();
  if (host.touchLift >= 0)
    host.dropLifted(commit ? host.lastTouchX : undefined, commit);
}

/** Handles onDocPointerDown callback for WarMultiSelect. */
export function handleDocPointerDown(host: MultiSelectHost, event: PointerEvent): void {
  if (!host.open) return;
  const inside = multiSelectIsInsidePress(
    event.composedPath(),
    host,
    host.outsideIgnore,
  );
  const own = event.composedPath().includes(host);
  if (inside) {
    host.keepOpen = !own;
    return;
  }
  setOpen(host, false);
  if (!host.outsidePassThrough) {
    event.preventDefault();
    event.stopPropagation();
    const swallow = (e: Event): void => {
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener('click', swallow, {
      capture: true,
      once: true,
    });
    // a press that never produces a click must not swallow a later one
    setTimeout(
      () => document.removeEventListener('click', swallow, true),
      400,
    );
  }
}

/** Handles onDocPointerMove callback for WarMultiSelect. */
export function handleDocPointerMove(host: MultiSelectHost, event: PointerEvent): void {
  if (!host.drag) return;
  const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
  if (!list) return;
  const box = list.getBoundingClientRect();
  host.autoSpeed = multiSelectAutoScrollSpeed(
    event.clientY,
    box.top,
    box.bottom,
  );
  if (host.autoSpeed !== 0 && !host.autoFrame) handleAutoScrollLoop(host);
}

/** Executes autoScrollLoop for WarMultiSelect. */
export function handleAutoScrollLoop(host: MultiSelectHost): void {
  host.autoFrame = requestAnimationFrame(() => {
    host.autoFrame = 0;
    autoScrollStep(host);
    if (host.drag && host.autoSpeed !== 0) handleAutoScrollLoop(host);
  });
}

/** Executes autoScrollStep for WarMultiSelect. */
export function autoScrollStep(host: MultiSelectHost): void {
  const list = host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
  if (!list || host.autoSpeed === 0) return;
  list.scrollTop += host.autoSpeed;
  if (host.virtualActive) host.listScroll = list.scrollTop;
}

/** Executes endGesture for WarMultiSelect. */
export function endGesture(host: MultiSelectHost, cancelled: boolean): void {
  host.longPress.cancel();
  host.autoSpeed = 0;
  if (host.autoFrame) cancelAnimationFrame(host.autoFrame);
  host.autoFrame = 0;
  const drag = host.drag;
  host.drag = undefined;
  if (!drag) return;
  if (drag.moved) host.suppressClick = true;
  if (cancelled && drag.moved) {
    host.model.setValue(drag.snapshot, { force: true, reason: 'api' });
    host.requestUpdate();
  }
}

/** Executes pointerAllowed for WarMultiSelect. */
export function pointerAllowed(host: MultiSelectHost, option: OptionItem<unknown>, gesture: MultiSelectGesture, selecting: boolean, range?: readonly number[],): boolean {
  if (!host.beforePointerSelect) return true;
  return (
    host.beforePointerSelect({
      value: host.optionModel.committedOf(option),
      gesture,
      pointerType: host.lastPointerType,
      selecting,
      ...(range ? { range } : {}),
    }) !== false
  );
}

/** Executes rotate for WarMultiSelect. */
export function rotate(host: MultiSelectHost, width: number, height: number): void {
  const before = [...host.model.values];
  host.updateViewport(width);
  if (!host.preserveStateOnResize) host.listScroll = 0;
  host.emit('orientation-change', {
    orientation: width >= height ? 'landscape' : 'portrait',
    kept: host.preserveStateOnResize ? before : [],
  });
}

/** Executes isTap for WarMultiSelect. */
export function isTap(host: MultiSelectHost, dx: number, dy: number): boolean {
  return multiSelectIsTap(dx, dy, host.tapSlop);
}

export * from './multi-select-click-modifiers.js';
