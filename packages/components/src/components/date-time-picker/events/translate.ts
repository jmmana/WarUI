import { getCommitted, getInput, getSource, syncValue, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { emitChange } from './change.js';
import { emitAccept, emitPopup, getPopupState } from './popup.js';
import { emitInput, syncError } from './field.js';
import { emitRange, emitRangeHover } from './range.js';
import { emitTimeView, emitView } from './observe.js';

type Detail = Record<string, unknown>;

const EXTERNAL = new Set(['external', 'normalize', 'update', 'prop']);

/** A committed single value. */
function handleValue(ctx: PickerEvents, detail: Detail): void {
  if (ctx.host.rangeValue?.start) return;
  const reason = String(detail.source);
  const isExternal = EXTERNAL.has(reason) && !ctx.gesture;
  if (isExternal && !ctx.host.emitOnPropChange) return syncValue(ctx);
  const data = { ...detail, changeSource: reason };
  emitChange(ctx, data, isExternal ? 'external-update' : reason, isExternal ? 'prop' : getSource(ctx));
}

const HANDLERS: Record<string, (ctx: PickerEvents, detail: Detail) => void> = {
  'value-change': handleValue,
  'dates-change': (ctx, detail) => emitChange(ctx, { value: detail.value }, ctx.gesture ? 'selection' : 'api'),
  'value-input': (ctx, detail) => {
    if (detail.source === 'typing') emitInput(ctx, 'text-edit');
  },
  'segment-change': (ctx) => emitInput(ctx, 'segment-edit'),
  'partial-change': (ctx) => emitInput(ctx, 'segment-edit'),
  'external-update-conflict': (ctx, detail) => {
    if (detail.policy !== 'overwrite') return;
    const text = getInput(ctx)?.value ?? '';
    emitEvent(ctx, 'input', { reason: 'external-override', text, parsedValue: null, isComplete: false, segment: undefined }, { source: 'prop' });
  },
  validation: (ctx) => syncError(ctx),
  accept: (ctx) => {
    getPopupState(ctx).isConfirming = true;
    // A confirm with no popup to close is told at the end of the gesture.
    queueMicrotask(() => {
      if (getPopupState(ctx).isConfirming) emitAccept(ctx, 'confirm-button');
    });
  },
  'open-change': (ctx, detail) => emitPopup(ctx, !!detail.open),
  'view-change': (ctx, detail) => emitView(ctx, detail),
  'time-view-change': (ctx, detail) => emitTimeView(ctx, detail),
  'clock-view-change': (ctx, detail) => emitTimeView(ctx, detail),
  'range-start': (ctx) => emitRange(ctx, getCommitted(ctx) as never),
  'range-change': (ctx, detail) => emitRange(ctx, ('value' in detail ? detail.value : detail) as never),
  'range-cancel': (ctx) => emitRange(ctx, null, 'cancel'),
  'range-preview': (ctx, detail) => emitRangeHover(ctx, detail as never),
};

/** Turns the published events of the picker into catalogue events; returns the undo. */
export function syncPublished(ctx: PickerEvents): () => void {
  return ctx.host.hub.on('*', (event) => HANDLERS[event.type]?.(ctx, (event.detail ?? {}) as Detail));
}
