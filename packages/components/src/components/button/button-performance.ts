/** A stable listener that always calls the most recently committed callback. */
export function warButtonStableCallback<Args extends unknown[], Result>(
  initial: (...args: Args) => Result,
): {
  callback: (...args: Args) => Result;
  update: (next: (...args: Args) => Result) => void;
} {
  let current = initial;
  return {
    callback: (...args) => current(...args),
    update: (next) => {
      current = next;
    },
  };
}

/** Object.is shallow comparison, matching Lit's unchanged-property bailout. */
export function warButtonPropsEqual(
  previous: Readonly<Record<string, unknown>>,
  next: Readonly<Record<string, unknown>>,
): boolean {
  const keys = Object.keys(previous);
  return (
    keys.length === Object.keys(next).length &&
    keys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(next, key) &&
        Object.is(previous[key], next[key]),
    )
  );
}

/** Assign only changed props; disable memo to explicitly request a debug render. */
export function warButtonApplyProps<T extends { requestUpdate(): void }>(
  target: T,
  next: Partial<T>,
  memo = true,
): number {
  let changes = 0;
  for (const key of Object.keys(next) as (keyof T)[]) {
    if (!Object.is(target[key], next[key])) {
      target[key] = next[key] as T[keyof T];
      changes++;
    }
  }
  if (!memo) target.requestUpdate();
  return changes;
}
