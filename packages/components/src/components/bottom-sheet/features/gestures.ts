/**
 * BottomSheet pointer/touch drag gestures, scroll handoff, velocity settle and rubber-band resistance.
 * Roadmap IDs: BSHT-A03-F01, BSHT-A03-F02, BSHT-A03-F03, BSHT-A03-F04, BSHT-A03-F05.
 */
import {
  computeResistance as resist,
  computeSettleDetent as settleDetent,
  computeVelocity as velocityOf,
} from '../sheet-drag-math.js';
import type {
  WarBottomSheet,
  WarBottomSheetDragDetail,
  WarBottomSheetInputProfile,
} from '../war-bottom-sheet.js';
import type { BottomSheetInternals, SheetGesture } from './internals.js';

const internal = (host: WarBottomSheet) =>
  host as unknown as BottomSheetInternals;

const NO_DRAG = 'input,select,textarea,[contenteditable],[data-war-no-drag]';

function profileFor(
  host: WarBottomSheet,
  type: SheetGesture['type'],
): Required<WarBottomSheetInputProfile> {
  return {
    enabled: true,
    slop: type === 'mouse' ? 3 : 8,
    ...host.inputProfiles[type],
  };
}

function canScroll(
  host: WarBottomSheet,
  gesture: SheetGesture,
  down: boolean,
): boolean {
  const body = internal(host).body;
  for (const element of gesture.path) {
    const room = element.scrollHeight - element.clientHeight;
    if (room > 0) {
      const style = getComputedStyle(element);
      if (/auto|scroll/.test(style.overflowY) || element === body) {
        if (down ? element.scrollTop > 0 : element.scrollTop < room - 1)
          return true;
      }
    }
    if (element === body) break;
  }
  return false;
}

function maxEligible(host: WarBottomSheet): number {
  const self = internal(host);
  return Math.max(
    ...self.resolved
      .filter((detent) => !detent.disabled)
      .map((detent) => detent.height),
    self.lastHeight,
  );
}

function claimsBody(
  host: WarBottomSheet,
  gesture: SheetGesture,
  dy: number,
): boolean {
  const down = dy > 0;
  if (canScroll(host, gesture, down)) return false;
  if (down) return host.scrollHandoff;
  return host.expandOnScroll && internal(host).lastHeight < maxEligible(host);
}

export function startGesture(
  host: WarBottomSheet,
  pointer: number,
  type: SheetGesture['type'],
  x: number,
  y: number,
  path: EventTarget[],
): boolean {
  const self = internal(host);
  if (self.gesture || !host.swipeable || !self.target || host.takeover)
    return false;
  if (!profileFor(host, type).enabled) return false;
  const elements = path.filter(
    (node): node is HTMLElement => node instanceof HTMLElement,
  );
  const zone = elements.some(
    (node) =>
      node.matches('.handle,header') || node.hasAttribute('data-war-drag'),
  );
  if (!zone && elements.some((node) => node.matches(NO_DRAG))) return false;
  const body = self.body;
  if (!zone && (!body || !elements.includes(body))) return false;
  if (!zone && !host.scrollHandoff && !host.expandOnScroll) return false;
  self.gesture = {
    pointer,
    type,
    x,
    y,
    from: self.lastHeight,
    height: self.lastHeight,
    mode: 'pending',
    origin: zone ? 'handle' : 'body',
    path: elements,
    samples: [],
  };
  return true;
}

/** Resolves a pending drag gesture into horizontal or vertical mode once slop is crossed. */
function resolvePendingGesture(host: WarBottomSheet, self: BottomSheetInternals, gesture: SheetGesture, dx: number, dy: number): boolean {
  if (gesture.mode === 'pending') {
    if (Math.hypot(dx, dy) < profileFor(host, gesture.type).slop) return false;
    const horizontal = Math.abs(dx) > Math.abs(dy);
    if (horizontal) {
      const forward = self.direction === 'rtl' ? -dx : dx;
      if (host.swipeDirection === 'down' || forward < 0) {
        self.gesture = null;
        return false;
      }
      gesture.mode = 'horizontal';
    } else {
      if (host.swipeDirection === 'inline-end') {
        self.gesture = null;
        return false;
      }
      if (gesture.origin === 'body' && !claimsBody(host, gesture, dy)) {
        self.gesture = null;
        return false;
      }
      gesture.mode = 'vertical';
    }
    const root = host.renderRoot.querySelector<HTMLElement>('.root');
    root?.setAttribute('data-dragging', '');
    if (gesture.mode === 'horizontal') root?.setAttribute('data-swipe-x', '');
    else {
      const top = maxEligible(host);
      self.surface?.style.setProperty('height', `${top}px`);
      self.surface?.style.setProperty(
        '--war-sheet-offset',
        `${top - gesture.from}px`,
      );
    }
    self.emit<WarBottomSheetDragDetail>('drag-start', {
      height: gesture.from,
      velocity: 0,
      target: host.snapPoint,
    });
  }
  return true;
}

/** Handles move gesture. */
export function applyGestureMove(
  host: WarBottomSheet,
  x: number,
  y: number,
  time: number,
): boolean {
  const self = internal(host);
  const gesture = self.gesture;
  if (!gesture) return false;
  const dx = x - gesture.x;
  const dy = y - gesture.y;
  if (!resolvePendingGesture(host, self, gesture, dx, dy)) return false;
  if (gesture.mode === 'horizontal') {
    const sign = self.direction === 'rtl' ? -1 : 1;
    const forward = Math.max(0, dx * sign);
    gesture.height = forward;
    self.surface?.style.setProperty('--war-sheet-x', `${forward * sign}px`);
  } else {
    const eligible = self.resolved.filter((detent) => !detent.disabled);
    const low = self.canDragDismiss ? 0 : (eligible[0]?.height ?? 0);
    const top = maxEligible(host);
    const raw = gesture.from - dy;
    gesture.height = self.reducedMotion
      ? Math.min(top, Math.max(low, raw))
      : resist(raw, low, top, host.resistance, host.resistanceCap);
    self.surface?.style.setProperty(
      '--war-sheet-offset',
      `${top - gesture.height}px`,
    );
    const lowest = eligible[0]?.height ?? 0;
    if (lowest)
      host.renderRoot
        .querySelector<HTMLElement>('.scrim')
        ?.style.setProperty(
          '--war-sheet-scrim-progress',
          String(Math.min(1, gesture.height / lowest)),
        );
  }
  gesture.samples.push({ time, height: gesture.height });
  if (gesture.samples.length > 32) gesture.samples.shift();
  return true;
}

/** Completes a horizontal swipe gesture by dismissing or snapping back. */
function handleHorizontalGesture(host: WarBottomSheet, self: BottomSheetInternals, gesture: SheetGesture, velocity: number): boolean {
  if (gesture.mode === 'horizontal') {
    const width = self.surface?.offsetWidth || self.hostSize.width;
    const away =
      gesture.height > width * host.dismissThreshold ||
      velocity >= host.velocityThreshold;
    self.emit<WarBottomSheetDragDetail>('drag-end', {
      height: self.lastHeight,
      velocity,
      target: away ? null : host.snapPoint,
    });
    if (away && host.dismissible) void self.handleValue(false, 'drag', 'user');
    else self.applyRest(true);
    return true;
  }
  return false;
}

/** Handles end gesture. */
export function handleGestureEnd(
  host: WarBottomSheet,
  time: number,
  cancelled: boolean,
): void {
  const self = internal(host);
  const gesture = self.gesture;
  self.gesture = null;
  if (!gesture || gesture.mode === 'pending') return;
  if (cancelled) {
    self.applyRest(true);
    return;
  }
  const velocity = velocityOf(gesture.samples, time, host.velocityWindow);
  if (handleHorizontalGesture(host, self, gesture, velocity)) return;
  const target = settleDetent({
    detents: self.resolved,
    start: host.snapPoint,
    height: gesture.height,
    velocity,
    velocityThreshold: host.velocityThreshold,
    distanceThreshold: host.distanceThreshold,
    maxSkip: host.maxSkip,
    dismissThreshold: host.dismissThreshold,
    dismissible: self.canDragDismiss,
  });
  self.emit<WarBottomSheetDragDetail>('drag-end', {
    height: gesture.height,
    velocity,
    target,
  });
  const root = host.renderRoot.querySelector<HTMLElement>('.root');
  root?.removeAttribute('data-dragging');
  void self.surface?.offsetWidth;
  if (target === null) {
    void self.handleValue(false, 'drag', 'user');
    return;
  }
  const detent = self.resolved.find((entry) => entry.id === target);
  self.applyRest(true);
  if (detent && detent.id !== host.snapPoint) self.applyProposeSnap(detent);
}

/** Keeps the original public name moveGesture as an alias of applyGestureMove. */
export { applyGestureMove as moveGesture };

/** Keeps the original public name endGesture as an alias of handleGestureEnd. */
export { handleGestureEnd as endGesture };

export {
  handlePointerDown,
  handlePointerMove,
  handlePointerEnd,
  handleTouchStart,
  handleTouchMove,
  handleTouchEnd,
} from '../sheet-gesture-events.js';
