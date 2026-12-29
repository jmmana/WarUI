import type { DateTimeModel } from '@warlockcode/warui-core/datetime/model';
import type { PickerEvents } from './context.js';
import { resolveProposal } from './change.js';
import type { WarDateTimePickerRange } from '../range-selection.js';

type Commit = (value: never, options?: never) => boolean | void;

const wrapped = new WeakSet<DateTimeModel>();

/** The replacement as internal milliseconds. */
function parseReplacement(model: DateTimeModel, value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.getTime();
  return typeof value === 'number' ? value : new Date(value as string).getTime();
}

/** Asks `beforeChange` before the model takes a date, a time or typed text. */
export function syncModelHooks(ctx: PickerEvents): void {
  const model = ctx.host.model;
  if (!model || wrapped.has(model)) return;
  wrapped.add(model);
  const input = model.input.bind(model);
  const selectDate = model.selectDate.bind(model);
  const setValue = model.setValue.bind(model);
  const commit = model.commit.bind(model);
  // With `commitOn="explicit"` or `commitTriggers`, typing only keeps a draft.
  const isDrafting = (): boolean => ctx.host.commitOn === 'explicit' || ctx.host.commitTriggers !== undefined;
  model.commit = (source) => {
    const ms = model.displayMs;
    if (!isDrafting() || ms === null) return commit(source);
    const next = resolveProposal<unknown>(ctx, ms, new Date(ms), source ?? 'commit');
    if (!next) {
      model.revert();
      return false;
    }
    if (next.isReplaced) input(parseReplacement(model, next.value), { source: 'typing' });
    return commit(source);
  };
  model.input = (ms, options = {}) => {
    if (ms === null || (isDrafting() && options.source === 'typing')) return input(ms, options);
    const reason = options.source ?? 'typing';
    const next = resolveProposal<unknown>(ctx, ms, new Date(ms), reason);
    if (!next) return false;
    return input(next.isReplaced ? parseReplacement(model, next.value) : ms, options);
  };
  model.selectDate = (date, source = 'selection') => {
    if (isDrafting() && source === 'typing') return selectDate(date, source);
    const shown = new Date(date.year, date.month - 1, date.day);
    const next = resolveProposal<unknown>(ctx, shown, shown, source);
    if (!next) return false;
    if (!next.isReplaced) return selectDate(date, source);
    return input(parseReplacement(model, next.value), { source });
  };
  const clear = model.clear.bind(model);
  model.clear = (options = {}) => {
    if (options.silent) return clear(options);
    const next = resolveProposal<unknown>(ctx, null, null, 'clear');
    if (!next) return false;
    return next.isReplaced ? input(parseReplacement(model, next.value), { source: 'api' }) : clear(options);
  };
  model.setValue = (raw, options = {}) => {
    if (options.silent) return setValue(raw, options);
    const next = resolveProposal(ctx, raw, raw, 'api');
    return next ? setValue(next.value, options) : false;
  };
}

/** Asks `beforeChange` before a complete range is applied. */
export function syncRangeHook(ctx: PickerEvents): () => void {
  const host = ctx.host as unknown as { applyRange: Commit };
  const own = Object.prototype.hasOwnProperty.call(host, 'applyRange');
  const apply = host.applyRange;
  host.applyRange = function (this: unknown, range: never, history?: never) {
    const value = range as unknown as WarDateTimePickerRange;
    if (!value.start || !value.end) return apply.call(this, range, history);
    const next = resolveProposal(ctx, value, value, 'selection');
    return next ? apply.call(this, next.value as never, history) : undefined;
  };
  return () => {
    if (own) host.applyRange = apply;
    else delete (host as Partial<typeof host>).applyRange;
  };
}
