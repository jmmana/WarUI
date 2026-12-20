/** Replaces the single listener in a set and returns the new one. */
export function updateSingleListener<T>(listeners: Set<T>, previous: T | undefined, next: T | undefined): T | undefined {
  if (previous) listeners.delete(previous);
  if (next) listeners.add(next);
  return next;
}
