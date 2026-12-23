/** The requests of a grid that are still on their way. */
const pending = new WeakMap<object, Set<AbortController>>();

/** A controller that `closeSignals` aborts with the others of the grid. */
export function createSignal(host: object): AbortController {
  let set = pending.get(host);
  if (!set) pending.set(host, (set = new Set()));
  const controller = new AbortController();
  set.add(controller);
  return controller;
}

/** Aborts them all: the grid left the page. */
export function closeSignals(host: object): void {
  for (const controller of pending.get(host) ?? []) controller.abort();
  pending.delete(host);
}
