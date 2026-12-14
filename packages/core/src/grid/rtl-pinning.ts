export type Direction = 'ltr' | 'rtl';
export type LogicalPin = 'start' | 'end' | 'left' | 'right' | false | undefined;

/** Physical side a pin sits on. 'start' and 'end' flip in RTL; 'left' and 'right' never do. */
export function resolvePinSide(
  pin: LogicalPin,
  direction: Direction,
): 'left' | 'right' | undefined {
  if (pin === 'left' || pin === 'right') return pin;
  if (pin === 'start') return direction === 'rtl' ? 'right' : 'left';
  if (pin === 'end') return direction === 'rtl' ? 'left' : 'right';
  return undefined;
}

/** Orders columns for display: left pins, free columns, right pins, in the order given. */
export function orderPinnedColumns<
  T extends { readonly id: string; readonly pin?: LogicalPin },
>(columns: readonly T[], direction: Direction): T[] {
  const side = (c: T) => resolvePinSide(c.pin, direction);
  return [
    ...columns.filter((c) => side(c) === 'left'),
    ...columns.filter((c) => side(c) === undefined),
    ...columns.filter((c) => side(c) === 'right'),
  ];
}
