/** With `segmentedInput` one hour digit stays until `:`, Right or the next digit. */
import type { handleEnsureEditor } from './date-time-picker-segment-editor.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

type SegmentEditor = NonNullable<ReturnType<typeof handleEnsureEditor>>;

/** The hour segment a lone digit waits in, and the one a digit is being typed in. */
const waiting = new WeakMap<DateTimePickerHost, number>();
const started = new WeakMap<DateTimePickerHost, number>();

/** Any other key, the focus leaving or a click ends the wait and the hour being typed. */
export function handleEndWaiting(host: DateTimePickerHost): void {
  waiting.delete(host);
  started.delete(host);
}

/** Leaves a waiting hour: a digit goes on to the next segment, and `:` only moves; true when done. */
export function handleLeaveWaiting(host: DateTimePickerHost, editor: SegmentEditor, char: string): boolean {
  const isWaiting = waiting.get(host) === editor.active;
  waiting.delete(host);
  if (!isWaiting || !/^[\p{Nd}:]$/u.test(char)) return false;
  editor.move(1);
  host.pendingSegmentFocus = true;
  if (char !== ':') return false;
  host.segTick++;
  return true;
}

/** True for a key that neither types the hour nor is held to type `:`. */
export function isEndingKey(key: string): boolean {
  return !/^([\p{Nd}:]|Shift|Control|Alt|AltGraph|Meta|CapsLock|NumLock)$/u.test(key);
}

/** True when the digit just typed filled the hour alone, so the focus must stay there. */
export function isWaitingDigit(host: DateTimePickerHost, editor: SegmentEditor, at: number, char: string, advanced: boolean): boolean {
  const isSecond = started.get(host) === at;
  started.delete(host);
  if (!host.segmentedInput || !/^\p{Nd}$/u.test(char)) return false;
  if (!advanced) started.set(host, at);
  const isWaiting = advanced && !isSecond && editor.segments[at]?.kind === 'hour';
  if (isWaiting) waiting.set(host, at);
  return isWaiting;
}
