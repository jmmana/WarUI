/** Swaps the single error listener: removes the previous one, adds the next, returns it. */
export function getReplaceSingleListener<T>(listeners: Set<T>, previous: T | undefined, next: T | undefined): T | undefined {
  if (previous) listeners.delete(previous);
  if (next) listeners.add(next);
  return next;
}
