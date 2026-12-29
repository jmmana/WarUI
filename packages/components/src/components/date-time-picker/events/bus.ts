import type { PickerEvents, EmitOptions } from './context.js';
import { getSource } from './context.js';
import { WarDateTimePickerError } from './errors.js';
import type { WarDateTimeEventType, WarDateTimePickerEvent } from './types.js';

const MAX_DEPTH = 10;

/** Builds the event object with the base fields and, when cancelable, the veto. */
function createDetail(ctx: PickerEvents, type: WarDateTimeEventType, data: object, options: EmitOptions, event: () => Event): Record<string, unknown> {
  const source = options.source ?? getSource(ctx);
  const isNative = source === 'pointer' || source === 'keyboard' || source === 'touch';
  const detail: Record<string, unknown> = {
    ...data,
    type,
    source,
    timestamp: Date.now(),
    instanceId: ctx.instanceId,
    nativeEvent: isNative ? (ctx.gesture?.event ?? null) : null,
    depth: ctx.level + ctx.running,
  };
  if (!type.startsWith('before')) return detail;
  detail.cancelable = !!options.isCancelable;
  detail.preventDefault = () => event().preventDefault();
  Object.defineProperty(detail, 'defaultPrevented', { enumerable: true, get: () => event().defaultPrevented });
  return detail;
}

/** Runs the calls that handlers made, in order, once the dispatch is over. */
function applyQueue(ctx: PickerEvents): void {
  while (ctx.running === 0 && ctx.queue.length) {
    const next = ctx.queue.shift()!;
    const before = ctx.level;
    ctx.level = next.level;
    next.run();
    ctx.level = before;
  }
}

/** Sends one event to listeners and to `onPickerEvent`; false when vetoed. */
function emitNow(ctx: PickerEvents, type: WarDateTimeEventType, data: object, options: EmitOptions): boolean {
  const name = `war-picker-${type.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
  const detail = createDetail(ctx, type, data, options, () => event);
  const event: Event = new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: !!options.isCancelable });
  ctx.running++;
  try {
    ctx.host.dispatchEvent(event);
    ctx.host.onPickerEvent?.(detail as unknown as WarDateTimePickerEvent);
  } finally {
    ctx.running--;
  }
  const isAllowed = !event.defaultPrevented;
  // After the transition under way, so a veto is decided and the order holds.
  if (ctx.queue.length) queueMicrotask(() => applyQueue(ctx));
  return isAllowed;
}

/** Emits now, or keeps it for `emitBuffered` while a method collects its events. */
export function emitEvent(ctx: PickerEvents, type: WarDateTimeEventType, data: object, options: EmitOptions = {}): boolean {
  if (!ctx.buffer || type.startsWith('before')) return emitNow(ctx, type, data, options);
  const source = options.source ?? getSource(ctx);
  ctx.buffer.push({ type, send: () => void emitNow(ctx, type, data, { ...options, source }) });
  return true;
}

/** Runs a change and then sends what it raised in the documented order. */
export function emitBuffered(ctx: PickerEvents, order: readonly WarDateTimeEventType[], run: () => void): void {
  const buffer: NonNullable<PickerEvents['buffer']> = [];
  ctx.buffer = buffer;
  try {
    run();
  } finally {
    ctx.buffer = undefined;
  }
  buffer.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  for (const entry of buffer) entry.send();
}

/** Runs a method as `api`: at once, or after the current dispatch when a handler called it. */
export function applyCall<T>(ctx: PickerEvents, run: () => T | Promise<T>): Promise<T> {
  const call = (): Promise<T> => {
    ctx.apiDepth++;
    try {
      return Promise.resolve(run());
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    } finally {
      ctx.apiDepth--;
    }
  };
  if (ctx.running === 0) return call();
  const level = ctx.level + 1;
  if (level >= MAX_DEPTH) {
    console.warn('war-date-time-picker: re-entrancy limit reached; the call was rejected.');
    return Promise.reject(new WarDateTimePickerError('re-entrancy-limit'));
  }
  return new Promise<T>((resolve, reject) => {
    ctx.queue.push({ level, run: () => void call().then(resolve, reject) });
  });
}
