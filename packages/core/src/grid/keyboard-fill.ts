export type FillDirection = 'down' | 'right' | 'up' | 'left';

export interface FillRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface FillCopy {
  readonly fromRow: number;
  readonly fromColumn: number;
  readonly toRow: number;
  readonly toColumn: number;
}

/** Maps a key press to a fill command: Mod+D fills down, Mod+R right, Mod+Shift+D up, Mod+Shift+R left. */
export function fillDirectionForKey(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}): FillDirection | undefined {
  if (!(event.ctrlKey || event.metaKey)) return undefined;
  const key = event.key.toLowerCase();
  if (key === 'd') return event.shiftKey ? 'up' : 'down';
  if (key === 'r') return event.shiftKey ? 'left' : 'right';
  return undefined;
}

/**
 * Copies for a keyboard fill: every cell of the range takes the value of the first row (down), last
 * row (up), first column (right) or last column (left). A single row or column fills from the cell
 * before the range, when there is one.
 */
export function planKeyboardFill(
  range: FillRect,
  direction: FillDirection,
): FillCopy[] {
  const out: FillCopy[] = [];
  const rows = range.bottom - range.top + 1;
  const cols = range.right - range.left + 1;
  for (let r = range.top; r <= range.bottom; r++) {
    for (let c = range.left; c <= range.right; c++) {
      if (direction === 'down') {
        const source = rows === 1 ? r - 1 : range.top;
        if (source >= 0 && source !== r)
          out.push({ fromRow: source, fromColumn: c, toRow: r, toColumn: c });
      } else if (direction === 'up') {
        const source = rows === 1 ? r + 1 : range.bottom;
        if (source !== r)
          out.push({ fromRow: source, fromColumn: c, toRow: r, toColumn: c });
      } else if (direction === 'right') {
        const source = cols === 1 ? c - 1 : range.left;
        if (source >= 0 && source !== c)
          out.push({ fromRow: r, fromColumn: source, toRow: r, toColumn: c });
      } else {
        const source = cols === 1 ? c + 1 : range.right;
        if (source !== c)
          out.push({ fromRow: r, fromColumn: source, toRow: r, toColumn: c });
      }
    }
  }
  return out;
}
