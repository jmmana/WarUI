import type { DataViewHost } from './data-view-host.js';

/** A method of the view, taking the view first. */
type Forwarded<K extends keyof DataViewHost> = DataViewHost[K] extends (...args: infer A) => infer R
  ? (host: DataViewHost, ...args: A) => R
  : never;

/** Calls a method of the view; the names below stay for code that imports them. */
export function handleMethod<K extends keyof DataViewHost>(method: K): Forwarded<K> {
  return ((host: DataViewHost, ...args: unknown[]) =>
    (host[method] as (...all: unknown[]) => unknown).apply(host, args)) as Forwarded<K>;
}
