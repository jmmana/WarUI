import { WarColorPicker } from './war-color-picker.js';

/**
 * Per-instance teardown registry shared by the opt-in modules. Everything an
 * instance registers outside its own shadow tree is released on disconnect.
 */
const reg = new WeakMap<object, Set<() => void>>();
export function track(host: object, fn: () => void): void {
  let set = reg.get(host);
  if (!set) reg.set(host, (set = new Set()));
  set.add(fn);
}
/** Adds a listener that is removed when the host is torn down. */
export function listen(
  host: object,
  target: EventTarget,
  type: string,
  fn: EventListener,
  options?: boolean | AddEventListenerOptions,
): void {
  target.addEventListener(type, fn, options);
  track(host, () => target.removeEventListener(type, fn, options));
}
export function release(host: object): void {
  const set = reg.get(host);
  if (!set) return;
  reg.delete(host);
  for (const fn of set) fn();
}
export function trackedCount(host: object): number {
  return reg.get(host)?.size ?? 0;
}
const proto = WarColorPicker.prototype;
// eslint-disable-next-line @typescript-eslint/unbound-method
const original = proto.disconnectedCallback;
proto.disconnectedCallback = function (this: WarColorPicker) {
  release(this);
  original.call(this);
};
