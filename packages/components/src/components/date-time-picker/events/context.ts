import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { WarDateTimePickerError } from './errors.js';
import type { WarDateTimeEventType, WarDateTimeSource } from './types.js';

/** The person's gesture that is running now. */
export interface Gesture {
  source: 'pointer' | 'keyboard' | 'touch';
  event: Event;
  type: string;
  key: string | undefined;
  /** The elements under the event, innermost first. */
  path: readonly Element[];
  isAccepted?: boolean;
  isInputSent?: boolean;
  /** The value changed during this gesture. */
  isSelected?: boolean;
}

export interface EmitOptions {
  source?: WarDateTimeSource;
  isCancelable?: boolean;
}

/** State shared by the parts of the event catalogue of one picker. */
export interface PickerEvents {
  readonly host: DateTimePickerHost;
  readonly instanceId: string;
  gesture: Gesture | undefined;
  /** Above zero while a method of the catalogue runs. */
  apiDepth: number;
  /** Handlers running now. */
  running: number;
  /** Nesting level of the queued call that is running. */
  level: number;
  queue: { run: () => void; level: number }[];
  buffer: { type: WarDateTimeEventType; send: () => void }[] | undefined;
  /** JSON of the last value told to listeners, and the value itself. */
  lastKey: string;
  lastValue: unknown;
  lastView: string;
  lastMonth: string;
  lastError: string | null;
  /** `lastError` was sent to listeners, not only taken as known. */
  isErrorTold: boolean;
}

let instances = 0;

/** A new state for one picker. */
export function createPickerEvents(host: DateTimePickerHost): PickerEvents {
  return {
    host, instanceId: host.id || `war-date-time-picker-${++instances}`, gesture: undefined,
    apiDepth: 0, running: 0, level: 0, queue: [], buffer: undefined,
    lastKey: '', lastValue: null, lastView: host.view, lastMonth: '', lastError: null, isErrorTold: false,
  };
}

/** Who is acting: a method call, else the running gesture, else the app. */
export function getSource(ctx: PickerEvents): WarDateTimeSource {
  if (ctx.apiDepth > 0) return 'api';
  return ctx.gesture?.source ?? 'api';
}

/** The committed value, a range included; null when empty. */
export function getCommitted(ctx: PickerEvents): unknown {
  const { host } = ctx;
  if (!host.model) return null;
  if (host.rangeValue?.start) return { ...host.rangeValue };
  return host.getValue() ?? null;
}

/** Remembers the value listeners know. */
export function syncValue(ctx: PickerEvents): void {
  ctx.lastValue = getCommitted(ctx);
  ctx.lastKey = JSON.stringify(ctx.lastValue);
}

/** Whether the value differs from the one listeners know. */
export function isValueNew(ctx: PickerEvents): boolean {
  return JSON.stringify(getCommitted(ctx)) !== ctx.lastKey;
}

/** The text input of the field. */
export function getInput(ctx: PickerEvents): HTMLInputElement | undefined {
  return ctx.host.renderRoot.querySelector<HTMLInputElement>('input[part~="input"], input') ?? undefined;
}

/** Fails when the picker is not in the document and drawn. */
export function isMountedOrThrow(ctx: PickerEvents): true {
  if (!ctx.host.isConnected || !ctx.host.model) throw new WarDateTimePickerError('not-mounted');
  return true;
}
