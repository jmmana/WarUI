/** The times a list offers. */
import { isTimeInRange } from './plain-time.js';

/** The times of a list: every `step` seconds from `min` (or midnight), inside the limits. */
export function timeSlots(step: number, min?: number, max?: number): number[] {
  const size = Math.max(1, Math.trunc(step));
  const base = min ?? 0;
  const slots: number[] = [];
  for (let at = base % size; at < 86_400; at += size)
    if (isTimeInRange(at, min, max)) slots.push(at);
  return slots;
}
