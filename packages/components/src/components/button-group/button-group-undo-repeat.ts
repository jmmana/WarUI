import type { ButtonGroupHost } from './button-group-host.js';
import {
  type ActionStatus,
  repeatTiming,
  MAX_REPEATS,
} from './group-behaviour.js';
import { isReducedMotionPreferred } from './button-group-accessibility.js';
import { getDetailOf, focusButton } from './button-group-button-lookup.js';
import { getActiveClock } from './button-group-metrics.js';
import { applyMark } from './button-group-overflow-fit.js';
import { getT } from './button-group-locale-formatting.js';
import { isLink } from './button-group-value-queries.js';
import { isBlocked } from './button-group-mixed-selection.js';
import { emitSay } from './button-group-selection-actions.js';

/** Executes toggleOwn for WarButtonGroup. */
export function toggleOwn(
  host: ButtonGroupHost,
  button: HTMLElement,
  index: number,
  value: unknown,
): void {
  if (
    host.mode !== 'action' ||
    isLink(host, button) ||
    !button.hasAttribute('pressed') ||
    button.hasAttribute('data-war-group-pressed')
  ) {
    return;
  }
  const pressed = button.getAttribute('pressed') === 'false';
  if (
    host.emit('toggle', { value, index, button, pressed }, { cancelable: true })
  ) {
    button.setAttribute('pressed', String(pressed));
  }
}
/** Executes runHandler for WarButtonGroup. */
export function handleRunHandler(
  host: ButtonGroupHost,
  button: HTMLElement,
  index: number,
  value: unknown,
): void {
  const handler = host.actionHandler;
  if (typeof handler !== 'function') {
    openUndoOffer(host, button);
    return;
  }
  if (host.pending.has(button)) return;
  button.removeAttribute('data-war-group-error');
  const controller = new AbortController();
  const work: { controller: AbortController; timer: unknown } = {
    controller,
    timer: undefined,
  };
  host.pending.set(button, work);
  const done = (status: ActionStatus, error?: unknown): void => handleSettleHandler(host, { button, index, value, work, controller }, status, error);
  let result: unknown;
  try {
    result = handler({ value, index, button, signal: controller.signal });
  } catch (error) {
    done('error', error);
    return;
  }
  if (typeof (result as { then?: unknown } | null)?.then !== 'function') {
    done('success');
    return;
  }
  button.setAttribute('loading', '');
  emitSay(host, getT(host, 'actionBusy', { label: host.text(button) }));
  if (host.actionTimeout > 0) {
    work.timer = getActiveClock(host).setTimeout(
      () => done('timeout', new Error('timeout')),
      host.actionTimeout,
    );
  }
  Promise.resolve(result).then(
    () => done('success'),
    (error: unknown) => done('error', error),
  );
}
/** Finishes a running action handler: clears its state and reports the outcome. */
function handleSettleHandler(
  host: ButtonGroupHost,
  context: { button: HTMLElement; index: number; value: unknown; work: { controller: AbortController; timer: unknown }; controller: AbortController },
  status: ActionStatus,
  error?: unknown,
): void {
  const { button, index, value, work, controller } = context;
  if (host.pending.get(button) !== work) return;
  host.pending.delete(button);
  getActiveClock(host).clearTimeout(work.timer);
  if (status === 'timeout') controller.abort();
  button.removeAttribute('loading');
  const failed = status === 'error' || status === 'timeout';
  applyMark(host, button, 'data-war-group-error', failed);
  if (failed) emitSay(host, getT(host, 'actionFailed', { label: host.text(button) }));
  host.emit('action-settled', {
    value,
    index,
    button,
    status,
    ...(failed ? { error } : {}),
  });
  if (status === 'success') openUndoOffer(host, button);
}
/** Executes offerUndo for WarButtonGroup. */
export function openUndoOffer(host: ButtonGroupHost, button: HTMLElement): void {
  if (!button.hasAttribute('undo')) return;
  handleUndoExpire(host, 'replaced');
  const message =
    button.getAttribute('undo')?.trim() ||
    getT(host, 'undoDone', { label: host.text(button) });
  host.undoing = { button, message };
  host.announce(message, { level: 'verbose' });
  openUndo(host);
}
/** Executes startUndo for WarButtonGroup. */
export function openUndo(host: ButtonGroupHost): void {
  getActiveClock(host).clearTimeout(host.undoTimer);
  host.undoTimer = getActiveClock(host).setTimeout(
    () => handleUndoExpire(host, 'timeout'),
    host.undoDuration,
  );
}
/** Executes expireUndo for WarButtonGroup. */
export function handleUndoExpire(
  host: ButtonGroupHost,
  reason: 'timeout' | 'replaced' | 'dismissed',
): void {
  getActiveClock(host).clearTimeout(host.undoTimer);
  const offer = host.undoing;
  if (!offer) return;
  host.undoing = null;
  host.emit('undo-expire', { ...getDetailOf(host, offer.button), reason });
}
/** Handles onUndo callback for WarButtonGroup. */
export function handleUndo(host: ButtonGroupHost): void {
  const offer = host.undoing;
  if (!offer) return;
  getActiveClock(host).clearTimeout(host.undoTimer);
  host.undoing = null;
  host.emit('undo', getDetailOf(host, offer.button));
  focusButton(host, offer.button);
}
/** Handles onUndoKey callback for WarButtonGroup. */
export function handleUndoKey(host: ButtonGroupHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !host.undoing) return;
  event.preventDefault();
  event.stopPropagation();
  const { button } = host.undoing;
  handleUndoExpire(host, 'dismissed');
  focusButton(host, button);
}
/** Executes startRepeat for WarButtonGroup. */
export function openRepeat(host: ButtonGroupHost, button: HTMLElement): void {
  host.repeating?.stop();
  if (
    !button.hasAttribute('repeat') ||
    button.hasAttribute('confirm') ||
    isLink(host, button) ||
    host.readOnly ||
    host.disabled ||
    isBlocked(host, button)
  ) {
    return;
  }
  computeView(host, button);
}
/** Computes view for startRepeat. */
function computeView(host: ButtonGroupHost, button: HTMLElement) {
  const view = host.ownerDocument.defaultView;
  const reduced = !host.animated || isReducedMotionPreferred(host, view);
  const timing = repeatTiming(host.repeatDelay, host.repeatInterval, reduced);
  const doc = host.ownerDocument;
  const state: NonNullable<typeof host.repeating> = {
    button,
    count: 0,
    timer: undefined,
    stop: () => {
      getActiveClock(host).clearTimeout(state.timer);
      doc.removeEventListener('pointerup', state.stop, true);
      doc.removeEventListener('pointercancel', state.stop, true);
      if (host.repeating === state) host.repeating = undefined;
      // The click that ends a hold arrives right after; clear the guard after it.
      getActiveClock(host).setTimeout(() => {
        if (host.suppress === button) host.suppress = undefined;
      }, 0);
    },
  };
  const tick = (): void => {
    if (!host.isConnected ||
      isBlocked(host, button) ||
      state.count >= MAX_REPEATS) {
      state.stop();
      return;
    }
    state.count++;
    host.suppress = button;
    host.emit('repeat', { ...getDetailOf(host, button), count: state.count });
    host.ticking = true;
    try {
      button.click();
    } finally {
      host.ticking = false;
    }
    state.timer = getActiveClock(host).setTimeout(tick, timing.interval);
  };
  host.repeating = state;
  doc.addEventListener('pointerup', state.stop, true);
  doc.addEventListener('pointercancel', state.stop, true);
  state.timer = getActiveClock(host).setTimeout(tick, timing.delay);
}

/** Executes hasUserButtons for WarButtonGroup. */
export function hasUserButtons(host: ButtonGroupHost): boolean {
  return [...host.children].some(
    (child) =>
      child.localName === 'war-button' &&
      !child.hasAttribute('slot') &&
      !child.hasAttribute('data-war-group-option'),
  );
}
/** Executes patternMessages for WarButtonGroup. */
export function patternMessages(host: ButtonGroupHost) {
  const loc = host.localize;
  return {
    bold: loc.message('buttonGroupBold'),
    italic: loc.message('buttonGroupItalic'),
    underline: loc.message('buttonGroupUnderline'),
    list: loc.message('buttonGroupViewList'),
    grid: loc.message('buttonGroupViewGrid'),
    pagerPrevious: loc.message('pagerPrevious'),
    pagerNext: loc.message('pagerNext'),
    pagerPage: (p: number, c: number) =>
      loc.message('pagerPage', { page: p, count: c }),
    rangeDay: loc.message('buttonGroupRangeDay'),
    rangeWeek: loc.message('buttonGroupRangeWeek'),
    rangeMonth: loc.message('buttonGroupRangeMonth'),
    rangeCustom: loc.message('buttonGroupRangeCustom'),
  };
}
