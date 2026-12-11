import type { WarToastAnnouncement } from './toast-announce.js';
import type { WarToasterStore, WarToastHandle } from './toast-store.js';

interface MatcherResult {
  pass: boolean;
  message: () => string;
}

type Subject = WarToasterStore | WarToastHandle;

const isHandle = (value: Subject): value is WarToastHandle => 'closed' in value;

/** The toast is queued or on screen. Pass a handle, or a store and an id. */
export function toBeOpenToast(subject: Subject, id?: string): MatcherResult {
  const open = isHandle(subject)
    ? subject.isActive()
    : id !== undefined && subject.isActive(id);
  return {
    pass: open,
    message: () => `expected the toast ${open ? 'not ' : ''}to be open`,
  };
}

/** The toast has this variant. */
export function toHaveToastVariant(
  store: WarToasterStore,
  id: string,
  variant: 'filled' | 'subtle' | 'outlined',
): MatcherResult {
  const found = store.getAll().find((t) => t.id === id)?.variant ?? 'filled';
  return {
    pass: found === variant,
    message: () => `expected variant "${variant}" but found "${found}"`,
  };
}

/** The handle closed with this reason. Await it first with `await handle.closed`. */
export async function toHaveBeenDismissedWith(
  handle: WarToastHandle,
  reason: string,
): Promise<MatcherResult> {
  const close = await Promise.race([
    handle.closed,
    new Promise<undefined>((resolve) => setTimeout(resolve, 0)),
  ]);
  return {
    pass: close?.reason === reason,
    message: () =>
      `expected dismissal reason "${reason}" but got ${close ? `"${close.reason}"` : 'none (still open)'}`,
  };
}

/** Something with this text was announced. */
export function toHaveAnnounced(
  records: readonly WarToastAnnouncement[],
  text: string | RegExp,
  politeness?: 'polite' | 'assertive',
): MatcherResult {
  const found = records.some(
    (r) =>
      (typeof text === 'string' ? r.text.includes(text) : text.test(r.text)) &&
      (politeness === undefined || r.politeness === politeness),
  );
  return {
    pass: found,
    message: () =>
      `expected ${found ? 'no ' : 'an '}announcement matching ${String(text)}; got ${JSON.stringify(records.map((r) => r.text))}`,
  };
}

export const warToastMatchers = {
  toBeOpenToast,
  toHaveToastVariant,
  toHaveBeenDismissedWith,
  toHaveAnnounced,
};

/** Registers the matchers with vitest or jest: `setupWarToastMatchers(expect)`. */
export function setupWarToastMatchers(expectLike: {
  extend(matchers: Record<string, unknown>): void;
}): void {
  expectLike.extend(warToastMatchers);
}
