import type { SwitchModel } from './switch-state.js';
import type { WarSwitchCause } from './switch-types.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';

/** Executes needsConfirm for WarSwitch. */
export function needsConfirm(host: SwitchHost, next: SwitchModel): boolean {
  const mode = host.confirmChange;
  if (mode === 'any') return true;
  if (mode === 'on') return next.checked && !next.indeterminate;
  if (mode === 'off') return !next.checked && !next.indeterminate;
  return false;
}

/** Executes gate for WarSwitch. */
export function gate(host: SwitchHost, next: SwitchModel, cause: WarSwitchCause,): boolean | Promise<boolean> {
  const internals = getSwitchInternals(host);
  const now = host.now();
  if (now < internals.lockedUntil) return false;
  if (host.debounce > 0 && now - internals.last < host.debounce) return false;
  const info = host.detail(next, cause);
  if (!host.emit('beforechange', info, { cancelable: true })) return false;
  const proceed = (): boolean => {
    internals.last = host.now();
    if (host.lock > 0) internals.lockedUntil = internals.last + host.lock;
    return true;
  };
  if (typeof host.beforeChange !== 'function') return proceed();
  if (host.optimistic) {
    internals.optimisticInfo = info;
    return proceed();
  }
  internals.busy = true;
  host.toggleAttribute('data-pending', true);
  return (async () => {
    let ok = false;
    try {
      ok = (await host.beforeChange?.(info)) === true;
    } catch (error) {
      host.fail('beforeChange', error);
      ok = false;
    }
    internals.busy = false;
    host.toggleAttribute('data-pending', false);
    return ok && proceed();
  })();
}

/** Executes feedback for WarSwitch. */
export function feedback(host: SwitchHost): void {
  if (host.haptics && typeof navigator.vibrate === 'function')
    navigator.vibrate(10);
  if (host.sound) {
    try {
      const Ctx = (globalThis as { AudioContext?: typeof AudioContext })
        .AudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      }
    } catch {
      /* sound is best effort */
    }
  }
  host.emit('feedback', { haptics: host.haptics, sound: host.sound });
}

/** Check whether the switch state forbids starting a change request. */
function isRequestBlocked(host: SwitchHost, isBusy: boolean): boolean {
  return Boolean(
    host.effectivelyDisabled ||
      host.readOnly ||
      host.locked ||
      host.loading ||
      host.pending ||
      isBusy,
  );
}

/** Ask the confirm handler and settle the change with its answer. */
async function handleConfirmAnswer(
  host: SwitchHost,
  info: ReturnType<SwitchHost['detail']>,
  next: SwitchModel,
  cause: WarSwitchCause,
): Promise<void> {
  const internals = getSwitchInternals(host);
  internals.busy = true;
  let isAccepted = false;
  try {
    isAccepted = (await host.confirmHandler?.(info)) === true;
  } catch (error) {
    host.fail('confirmHandler', error);
    isAccepted = false;
  }
  internals.busy = false;
  host.settle(isAccepted, next, cause);
}

/** Executes request for WarSwitch. */
export async function handleChangeRequest(host: SwitchHost, cause: WarSwitchCause, forced?: SwitchModel,): Promise<void> {
  const internals = getSwitchInternals(host);
  if (isRequestBlocked(host, internals.busy)) return;
  host.errorState = '';
  const next = forced ?? host.next();
  if (
    forced &&
    forced.checked === host.checked &&
    forced.indeterminate === host.indeterminate
  )
    return;
  const allowed = host.gate(next, cause);
  if (!(typeof allowed === 'boolean' ? allowed : await allowed)) return;
  if (host.haptics || host.sound) host.feedback();
  if (!host.needsConfirm(next)) {
    const before = { checked: host.checked, indeterminate: host.indeterminate };
    const optimistic = internals.optimisticInfo;
    internals.optimisticInfo = undefined;
    if (host.commit(next, cause) && optimistic) host.verify(optimistic, before);
    return;
  }
  const info = host.detail(next, cause);
  const requested = {
    checked: next.checked,
    indeterminate: next.indeterminate,
  };
  host.emit('confirm', { status: 'requested', ...requested });
  if (host.confirmHandler) {
    await handleConfirmAnswer(host, info, next, cause);
    return;
  }
  host.pending = { ...next, cause };
  await host.updateComplete;
  host.shadowRoot?.querySelector<HTMLElement>('[part="cancel"]')?.focus();
}

/** Executes settle for WarSwitch. */
export function settle(host: SwitchHost, accepted: boolean, next: SwitchModel, cause: WarSwitchCause) {
  host.emit('confirm', {
    status: accepted ? 'confirmed' : 'canceled',
    checked: next.checked,
    indeterminate: next.indeterminate,
  });
  if (accepted) host.commit(next, cause);
}

/** Executes answer for WarSwitch. */
export function answer(host: SwitchHost, accepted: boolean): void {
  const pending = host.pending;
  if (!pending) return;
  host.pending = undefined;
  host.settle(accepted, pending, pending.cause);
  void host.updateComplete.then(() => host.button?.focus());
}

export { handleChangeRequest as request };
