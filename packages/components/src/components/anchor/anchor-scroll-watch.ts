
export const watchers = new WeakMap<EventTarget, Set<() => void>>();

/** One listener per scroll target, shared by every instance that watches it. @exception default-path */
export function getWatch(target: EventTarget, callback: () => void): () => void {
  let set = watchers.get(target);
  if (!set) {
    const callbacks = (set = new Set());
    watchers.set(target, set);
    target.addEventListener(
      'scroll',
      () => callbacks.forEach((each) => each()),
      { passive: true },
    );
  }
  set.add(callback);
  return () => set.delete(callback);
}
