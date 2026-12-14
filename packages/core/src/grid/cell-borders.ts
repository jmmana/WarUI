export type BorderSide = 'top' | 'right' | 'bottom' | 'left';

export interface BorderStyle {
  readonly width: number;
  /** A theme token name such as border-strong, never a colour literal. */
  readonly token: string;
}

export type ResolvedBorders = Partial<Record<BorderSide, BorderStyle>>;

export interface CellBorders {
  /** Sets the sides on every cell of the range. `null` removes the side. */
  set(
    range: { top: number; left: number; bottom: number; right: number },
    sides: readonly BorderSide[],
    style: BorderStyle | null,
  ): void;
  /** The single border for each side of a cell, after shared-edge precedence. */
  resolve(row: number, column: number): ResolvedBorders;
}

export function createCellBorders(): CellBorders {
  let sequence = 0;
  const cells = new Map<
    string,
    Partial<Record<BorderSide, { style: BorderStyle; order: number }>>
  >();
  const key = (r: number, c: number) => `${r}:${c}`;
  const pick = (
    a?: { style: BorderStyle; order: number },
    b?: { style: BorderStyle; order: number },
  ) => {
    if (!a || !b) return (a ?? b)?.style;
    if (a.style.width !== b.style.width)
      return a.style.width > b.style.width ? a.style : b.style;
    return a.order >= b.order ? a.style : b.style;
  };
  return {
    set(range, sides, style) {
      const order = ++sequence;
      for (let r = range.top; r <= range.bottom; r++)
        for (let c = range.left; c <= range.right; c++) {
          const entry = cells.get(key(r, c)) ?? {};
          for (const side of sides) {
            if (style) entry[side] = { style, order };
            else delete entry[side];
          }
          cells.set(key(r, c), entry);
        }
    },
    resolve(row, column) {
      const own = cells.get(key(row, column)) ?? {};
      const out: ResolvedBorders = {};
      const sides: [BorderSide, BorderSide, number, number][] = [
        ['top', 'bottom', row - 1, column],
        ['bottom', 'top', row + 1, column],
        ['left', 'right', row, column - 1],
        ['right', 'left', row, column + 1],
      ];
      for (const [side, facing, r, c] of sides) {
        const winner = pick(own[side], cells.get(key(r, c))?.[facing]);
        if (winner) out[side] = winner;
      }
      return out;
    },
  };
}
