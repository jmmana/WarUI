export { getBlockSize } from './kanban-block-size.js';

/** Returns the value when it is a positive finite number, else the fallback. */
export function getPositiveNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}
