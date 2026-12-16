import { BOUND } from '../../components/button/button-host.js';

/** Adds listeners to an element once per element and key. */
export function applyListeners(
  target: EventTarget | null | undefined,
  key: string,
  listeners: Record<string, (event: Event) => void>,
): void {
  if (!target) return;
  let keys = BOUND.get(target);
  if (!keys) BOUND.set(target, (keys = new Set()));
  if (keys.has(key)) return;
  keys.add(key);
  for (const [type, listener] of Object.entries(listeners))
    target.addEventListener(type, listener);
}
