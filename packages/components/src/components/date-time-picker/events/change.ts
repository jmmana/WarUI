import { getCommitted, getInput, getSource, isValueNew, syncValue, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { syncError } from './field.js';
import type { WarDateTimeSource } from './types.js';

/** What `beforeChange` replaced, waiting for the `change` that tells it. */
const overrides = new WeakMap<PickerEvents, { proposedValue: unknown }>();

/** After a change in a controlled picker: says so when the parent did not take it. */
function syncControlled(ctx: PickerEvents, previousKey: string): void {
  if (ctx.host.value === undefined) return;
  void Promise.resolve().then(async () => {
    await ctx.host.updateComplete;
    if (JSON.stringify(getCommitted(ctx)) !== previousKey) return;
    const text = getInput(ctx)?.value ?? '';
    emitEvent(ctx, 'input', { reason: 'controlled-revert', text, parsedValue: ctx.host.parseDate(text), isComplete: true, segment: undefined }, { source: 'system' });
  });
}

/** Emits `change` when the value really differs from the last one told. */
export function emitChange(ctx: PickerEvents, data: Record<string, unknown>, reason: string, source: WarDateTimeSource = getSource(ctx)): void {
  const previousValue = data.previousValue ?? ctx.lastValue ?? null;
  const value = data.value ?? null;
  const override = overrides.get(ctx);
  overrides.delete(ctx);
  if (JSON.stringify(value) === JSON.stringify(previousValue)) return;
  const previousKey = ctx.lastKey;
  if (ctx.gesture) ctx.gesture.isSelected = true;
  emitEvent(ctx, 'change', { ...data, value, previousValue, reason, ...(override && { adjusted: true, ...override }) }, { source });
  syncValue(ctx);
  if (ctx.host.value !== undefined && source !== 'prop') {
    ctx.lastKey = JSON.stringify(ctx.host.model ? getCommitted(ctx) : null);
    syncControlled(ctx, previousKey);
  }
  // Next to its change: ahead of `accept` and `close`.
  syncError(ctx);
}

/** Offers a commit to `beforeChange`; returns what to apply, or undefined when vetoed. */
export function resolveProposal<T>(ctx: PickerEvents, proposed: T, shown: unknown, reason: string): { value: T; isReplaced: boolean } | undefined {
  overrides.delete(ctx);
  const result = { value: proposed, isReplaced: false };
  const isAllowed = emitEvent(ctx, 'beforeChange', {
    reason,
    proposedValue: shown,
    setValue: (next: T) => {
      result.value = next;
      result.isReplaced = true;
    },
  }, { isCancelable: true });
  if (!isAllowed) return undefined;
  if (result.isReplaced) overrides.set(ctx, { proposedValue: shown });
  return result;
}

/** A value set by the app: told only with `emitOnPropChange`. */
export function syncExternalValue(ctx: PickerEvents): void {
  if (!ctx.host.model || !isValueNew(ctx)) return;
  if (ctx.host.emitOnPropChange) {
    const value = getCommitted(ctx);
    if (resolveProposal(ctx, value, value, 'external-update'))
      emitChange(ctx, { value }, 'external-update', 'prop');
  }
  syncValue(ctx);
}
