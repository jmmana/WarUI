import type { WarSkeleton } from '@warlockcode/warui';

/** One-line accessibility summary of a skeleton for the live readouts. */
export function a11ySummary(el: WarSkeleton): string {
  const root = el.shadowRoot;
  const hidden = root?.querySelectorAll('[aria-hidden="true"]').length ?? 0;
  const focusable =
    root?.querySelectorAll(
      'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])',
    ).length ?? 0;
  return [
    `aria-busy=${String(el.getAttribute('aria-busy'))}`,
    `aria-hidden nodes=${hidden}`,
    `focusable placeholders=${focusable}`,
  ].join('; ');
}

/** Returns whether a media query currently matches (false when unsupported). */
export function mediaMatches(query: string): boolean {
  return globalThis.matchMedia?.(query).matches ?? false;
}
