import { getCommitted, getInput, isMountedOrThrow, type PickerEvents } from './context.js';
import { applyCall } from './bus.js';
import { emitAccept, getPopupState } from './popup.js';
import { WarDateTimePickerError } from './errors.js';
import { isOpenBlocked } from '../date-time-picker-form-state.js';

export interface WarDateTimeOpenOptions {
  /** Moves focus into the popup; off by default. */
  focus?: boolean;
}

export interface WarDateTimeCloseOptions {
  /** `false` drops the pending value and gives back the one the popup opened with. */
  commit?: boolean;
}

const opening = new WeakMap<PickerEvents, Promise<void>>();

/** Waits until the popup is reported open or closed; the panel code may still load. */
async function syncReported(ctx: PickerEvents, isOpen: boolean): Promise<void> {
  for (let turn = 0; turn < 20; turn++) {
    await ctx.host.updateComplete;
    if (ctx.host.wasOpen === isOpen || ctx.host.open !== isOpen) return;
    await new Promise((done) => setTimeout(done));
  }
}

/** Opens the popup and, with `focus`, moves into it. */
async function openNow(ctx: PickerEvents, options: WarDateTimeOpenOptions): Promise<void> {
  const active = ctx.host.ownerDocument.activeElement;
  ctx.host.show();
  if (!ctx.host.open) throw new WarDateTimePickerError('prevented');
  await syncReported(ctx, true);
  const cell = ctx.host.renderRoot.querySelector<HTMLElement>('[data-cell][tabindex="0"]');
  if (options.focus) cell?.focus();
  else if (active instanceof HTMLElement && ctx.host.ownerDocument.activeElement === ctx.host && active !== ctx.host) active.focus();
}

/** `openPopup()`: one promise per opening. */
export function openPopup(ctx: PickerEvents, options: WarDateTimeOpenOptions = {}): Promise<void> {
  const pending = opening.get(ctx);
  if (pending) return pending;
  const promise = applyCall(ctx, () => {
    isMountedOrThrow(ctx);
    if (isOpenBlocked(ctx.host)) throw new WarDateTimePickerError(ctx.host.readonly ? 'read-only' : 'disabled');
    if (ctx.host.display === 'inline' || ctx.host.open) return undefined;
    return openNow(ctx, options);
  }).finally(() => opening.delete(ctx));
  opening.set(ctx, promise);
  return promise;
}

/** Applies or drops what waits for confirmation. */
function applyPending(ctx: PickerEvents, isCommit: boolean): void {
  const { host } = ctx;
  if (isCommit && host.draft !== undefined) {
    host.applyWall(host.draft, 'selection');
    host.draft = undefined;
    emitAccept(ctx, 'confirm-button');
  } else if (!isCommit) {
    host.draft = undefined;
    const base = getPopupState(ctx).baseKey;
    if (host.value === undefined && base && base !== JSON.stringify(getCommitted(ctx))) {
      const value = JSON.parse(base) as unknown;
      if (value === null) host.clear();
      else host.setValue(value);
    }
  }
}

/** `closePopup({ commit })`; waits for an opening that is under way. */
export async function closePopup(ctx: PickerEvents, options: WarDateTimeCloseOptions = {}): Promise<void> {
  const pending = opening.get(ctx);
  if (pending) await pending;
  return applyCall(ctx, () => {
    isMountedOrThrow(ctx);
    if (!ctx.host.open || ctx.host.display === 'inline') return undefined;
    applyPending(ctx, options.commit !== false);
    const inside = ctx.host.matches(':focus-within');
    ctx.host.hide({ reason: 'api', ...(options.commit === false && { commit: false }) });
    if (ctx.host.open) throw new WarDateTimePickerError('prevented');
    return syncReported(ctx, false).then(() => {
      if (inside && !ctx.host.noReturnFocus) getInput(ctx)?.focus();
    });
  });
}
