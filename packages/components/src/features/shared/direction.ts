export type WarDirection = 'ltr' | 'rtl';

/** Resolves `auto` or empty direction from the element, then the document. */
export function resolveDirection(
  value: string | null | undefined,
  el: { closest?: (s: string) => Element | null; ownerDocument?: Document },
): WarDirection {
  if (value === 'ltr' || value === 'rtl') return value;
  const own = el.closest?.('[dir]')?.getAttribute('dir');
  if (own === 'ltr' || own === 'rtl') return own;
  return el.ownerDocument?.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
}

/** Whether a CSS `writing-mode` runs top to bottom. */
export const isVerticalWritingMode = (
  mode: string | null | undefined,
): boolean => !!mode && /^(vertical|sideways)/.test(mode);

/** Flips a logical inline side for a direction. */
export const inlineSide = (side: 'start' | 'end', dir: WarDirection) =>
  (side === 'start') === (dir === 'ltr') ? 'left' : 'right';
