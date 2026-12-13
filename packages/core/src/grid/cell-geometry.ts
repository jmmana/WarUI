export interface WarGridGeometryColumn {
  readonly id: string;
  readonly width: number;
  readonly pinned?: 'left' | 'right';
}

export interface WarGridGeometryInput {
  readonly columns: readonly WarGridGeometryColumn[];
  readonly rowIds: readonly string[];
  readonly rowHeight: number;
  readonly headerHeight: number;
  readonly viewportWidth: number;
  readonly scrollLeft: number;
  readonly scrollTop: number;
  /** Merged cells: top-left cell with spans. */
  readonly merges?: readonly {
    rowId: string;
    colId: string;
    rowSpan: number;
    colSpan: number;
  }[];
}

export interface WarGridRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface WarGridHit {
  readonly rowId?: string;
  readonly colId?: string;
  readonly area: 'header' | 'body' | 'pinned-left' | 'pinned-right' | 'outside';
}

export interface WarGridGeometry {
  getCellBounds(rowId: string, colId: string): WarGridRect | undefined;
  hitTest(x: number, y: number): WarGridHit;
}

/** Computes viewport-relative cell bounds, accounting for scroll, pinning and merges. */
export function createGridGeometry(
  input: WarGridGeometryInput,
): WarGridGeometry {
  const left = input.columns.filter((c) => c.pinned === 'left');
  const right = input.columns.filter((c) => c.pinned === 'right');
  const mid = input.columns.filter((c) => !c.pinned);
  const sum = (cs: readonly WarGridGeometryColumn[]) =>
    cs.reduce((a, c) => a + c.width, 0);
  const leftW = sum(left);
  const rightW = sum(right);
  const rightStart = input.viewportWidth - rightW;

  const colX = (
    id: string,
  ): { x: number; w: number; fixed: boolean } | undefined => {
    let x = 0;
    for (const c of left) {
      if (c.id === id) return { x, w: c.width, fixed: true };
      x += c.width;
    }
    x = leftW - input.scrollLeft;
    for (const c of mid) {
      if (c.id === id) return { x, w: c.width, fixed: false };
      x += c.width;
    }
    x = rightStart;
    for (const c of right) {
      if (c.id === id) return { x, w: c.width, fixed: true };
      x += c.width;
    }
    return undefined;
  };

  const spanW = (colId: string, span: number) => {
    const i = input.columns.findIndex((c) => c.id === colId);
    return input.columns.slice(i, i + span).reduce((a, c) => a + c.width, 0);
  };

  return {
    getCellBounds(rowId, colId) {
      const r = input.rowIds.indexOf(rowId);
      const c = colX(colId);
      if (r < 0 || !c) return undefined;
      const m = input.merges?.find(
        (x) => x.rowId === rowId && x.colId === colId,
      );
      return {
        x: c.x,
        y: input.headerHeight + r * input.rowHeight - input.scrollTop,
        width: m ? spanW(colId, m.colSpan) : c.w,
        height: input.rowHeight * (m?.rowSpan ?? 1),
      };
    },
    hitTest(x, y) {
      if (x < 0 || y < 0 || x >= input.viewportWidth)
        return { area: 'outside' };
      const inLeft = x < leftW;
      const inRight = right.length > 0 && x >= rightStart;
      let colId: string | undefined;
      if (inLeft) {
        let a = 0;
        for (const c of left) {
          if (x < a + c.width) colId = c.id;
          if (colId) break;
          a += c.width;
        }
      } else if (inRight) {
        let a = rightStart;
        for (const c of right) {
          if (x < a + c.width) colId = c.id;
          if (colId) break;
          a += c.width;
        }
      } else {
        let a = leftW - input.scrollLeft;
        for (const c of mid) {
          if (x >= a && x < a + c.width) colId = c.id;
          if (colId) break;
          a += c.width;
        }
      }
      if (y < input.headerHeight) return { colId, area: 'header' };
      const ri = Math.floor(
        (y - input.headerHeight + input.scrollTop) / input.rowHeight,
      );
      const rowId = input.rowIds[ri];
      if (rowId === undefined) return { colId, area: 'outside' };
      let area: WarGridHit['area'] = 'body';
      if (inLeft) area = 'pinned-left';
      else if (inRight) area = 'pinned-right';
      return { rowId, colId, area };
    },
  };
}
