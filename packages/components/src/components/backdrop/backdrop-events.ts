import { enumOr } from '../../base/variants.js';
import { SWIPE_KEYS } from './backdrop-a11y.js';
import { findFocusTarget } from './backdrop-integration.js';
import { WAR_BACKDROP_SWIPES } from './backdrop-interaction.js';
import { MAX_DELAY, parseMs, toNumber } from './backdrop-values.js';
import { stackPosition } from './backdrop-stack.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import { closeValue, isTop } from './backdrop-visibility.js';

/** Handles onHover callback for WarBackdrop. */
export function handleHover(host: BackdropHost, event: Event): void {
  const internals = getBackdropInternals(host);
  internals.hovered = event.type === 'mouseenter';
  host.toggleAttribute('data-hovered', internals.hovered);
}

/** Handles onFocusState callback for WarBackdrop. */
export function handleFocusState(host: BackdropHost, event: Event): void {
  const internals = getBackdropInternals(host);
  internals.focused = event.type === 'focusin';
  host.toggleAttribute('data-focused', internals.focused);
}

/** Handles onRegister callback for WarBackdrop. */
export function handleRegister(host: BackdropHost, event: Event): void {
  const dialog =
    (event as CustomEvent<{ dialog?: HTMLElement }>).detail?.dialog ??
    (event.target as HTMLElement);
  if (dialog instanceof HTMLElement) host.registerDialog(dialog);
}

/** Executes contentArea for WarBackdrop. */
export function getContentArea(host: BackdropHost): number {
  const slot = host.shadowRoot?.querySelector<HTMLSlotElement>('slot');
  const el = slot?.assignedElements({ flatten: true })[0];
  const box = el?.getBoundingClientRect();
  return box ? box.width * box.height : 0;
}

/** Executes adaptive for WarBackdrop. */
export function applyAdaptive(host: BackdropHost): void {
  const light = Number(host.adaptiveDim);
  if (!Number.isFinite(light)) {
    host.lightDim = undefined;
    return;
  }
  const big =
    getContentArea(host) >= Math.max(Number(host.adaptiveThreshold) || 0, 0);
  host.lightDim = big ? Math.min(Math.max(light, 0), 1) : 0;
}

/** Handles onLayerKey callback for WarBackdrop. */
export function handleLayerKey(host: BackdropHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && host.hintOpen) {
    host.hintOpen = false;
    event.stopPropagation();
    return;
  }
  const keys = SWIPE_KEYS[String(host.swipe)];
  if (keys?.includes(event.key) && !host.passive && event.target !== host) {
    event.preventDefault();
    void closeValue(host, 'swipe');
    return;
  }
  if (event.key === 'Tab' && (host.trapFocus || host.modal)) {
    const items = [
      ...host.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      ),
    ];
    if (!items.length) return;
    const active = host.ownerDocument.activeElement;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

/** Executes handoff for WarBackdrop. */
export function applyHandoff(host: BackdropHost): void {
  if (!(host.focusContent || host.modal)) return;
  const target = findFocusTarget(host, host.focusTarget);
  target?.focus({ preventScroll: true });
}

/** Executes stepTour for WarBackdrop. */
export function applyStepTour(host: BackdropHost, index: number): void {
  const steps = host.tour ?? [];
  if (!steps.length) return;
  const next = Math.min(Math.max(index, 0), steps.length - 1);
  host.tourStep = next;
  host.spotlight = steps[next]!.target;
  host.emit('tour-step', { index: next, total: steps.length });
}

/** Executes nextStep for WarBackdrop. */
export function applyNextStep(host: BackdropHost): void {
  applyStepTour(host, host.tourStep + 1);
}

/** Executes prevStep for WarBackdrop. */
export function applyPrevStep(host: BackdropHost): void {
  applyStepTour(host, host.tourStep - 1);
}

/** Executes endTour for WarBackdrop. */
export function handleTour(host: BackdropHost): Promise<boolean> {
  host.emit('tour-end', { index: host.tourStep });
  return host.hide();
}

/** Handles onKey callback for WarBackdrop. */
export function handleKey(host: BackdropHost, event: KeyboardEvent): void {
  if (
    event.key !== 'Escape' ||
    !(host.dismissOnEscape || host.modal) ||
    event.defaultPrevented
  )
    return;
  if (!isTop(host) || stackPosition(host) < 0) return;
  void closeValue(host, 'escape');
}

/** Handles onBaseClick callback for WarBackdrop. */
export function handleBaseClick(host: BackdropHost, event: MouseEvent): void {
  const onDim =
    (event.composedPath()[0] as HTMLElement | undefined)?.getAttribute?.(
      'part',
    ) === 'dim' || event.target === event.currentTarget;
  host.emit('click', {
    target: onDim ? 'dim' : 'content',
    x: event.clientX,
    y: event.clientY,
  });
  host.emit('use', { kind: 'click', cause: 'outside-click', at: Date.now() });
  if (enumOr(host.propagation, ['pass', 'stop'], 'pass') === 'stop')
    event.stopPropagation();
  if (host.passive || host.pointer === 'pass') return;
  if (isPassThrough(host, event)) return;
  if (host.dismissOnClick && event.target === event.currentTarget)
    void closeValue(host, 'outside-click');
  else if (
    host.dismissOnClick &&
    (event.composedPath()[0] as HTMLElement | undefined)?.getAttribute?.(
      'part',
    ) === 'dim'
  )
    void closeValue(host, 'outside-click');
}

/** Executes passThrough for WarBackdrop. */
export function isPassThrough(host: BackdropHost, event: MouseEvent): boolean {
  const selector = host.passZones.trim();
  if (!selector) return false;
  let hit: Element | undefined;
  try {
    hit = host.ownerDocument
      .elementsFromPoint(event.clientX, event.clientY)
      .find((e) => e !== host && !host.contains(e) && e.matches(selector));
  } catch {
    return false;
  }
  if (!hit) return false;
  host.emit('pass-through', { selector });
  (hit as HTMLElement).click?.();
  return true;
}

/** Handles onPointerDown callback for WarBackdrop. */
export function handlePointerDown(host: BackdropHost, event: PointerEvent): void {
  const internals = getBackdropInternals(host);
  if (enumOr(host.propagation, ['pass', 'stop'], 'pass') === 'stop')
    event.stopPropagation();
  internals.swipeStart = { x: event.clientX, y: event.clientY };
}

/** Handles onPointerUp callback for WarBackdrop. */
export function handlePointerUp(host: BackdropHost, event: PointerEvent): void {
  const internals = getBackdropInternals(host);
  const start = internals.swipeStart;
  internals.swipeStart = undefined;
  const mode = enumOr(host.swipe, WAR_BACKDROP_SWIPES, 'none');
  if (!start || mode === 'none' || host.passive) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  const min = Math.max(toNumber(host.swipeThreshold) ?? 60, 1);
  const dir =
    Math.abs(dx) > Math.abs(dy)
      ? dx > 0
        ? 'right'
        : 'left'
      : dy > 0
        ? 'down'
        : 'up';
  if (
    Math.max(Math.abs(dx), Math.abs(dy)) >= min &&
    (mode === 'any' || mode === dir)
  )
    void closeValue(host, 'swipe');
}

/** Handles onContentLeave callback for WarBackdrop. */
export function handleContentLeave(host: BackdropHost, event: PointerEvent): void {
  const internals = getBackdropInternals(host);
  if (
    event.relatedTarget instanceof Node &&
    host.contains(event.relatedTarget)
  )
    return;
  const ms = parseMs(host.hoverDismiss, 0, MAX_DELAY);
  if (ms === 0) return;
  clearTimeout(internals.hoverTimer);
  internals.hoverTimer = setTimeout(() => void closeValue(host, 'hover'), ms);
}

/** Handles onContentEnter callback for WarBackdrop. */
export function handleContentEnter(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.hoverTimer);
  internals.hoverTimer = undefined;
}
