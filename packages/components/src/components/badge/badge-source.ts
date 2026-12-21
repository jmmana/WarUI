import { type WarBadgeSubscribable } from './badge-types.js';

/** True when the value is a promise-like object. */
export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/** True when the value is an async iterable. */
export function isAsyncIterable(value: unknown): value is AsyncIterable<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { [Symbol.asyncIterator]?: unknown })[
      Symbol.asyncIterator
    ] === 'function'
  );
}

/** True when the value is an observable with a subscribe method. */
export function isSubscribable(value: unknown): value is WarBadgeSubscribable {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { subscribe?: unknown }).subscribe === 'function'
  );
}

/** True when the value is a promise, async iterable or observable. */
export function isAsyncSource(value: unknown): boolean {
  return isThenable(value) || isAsyncIterable(value) || isSubscribable(value);
}
