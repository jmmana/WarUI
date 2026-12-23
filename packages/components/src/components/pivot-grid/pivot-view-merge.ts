import type { PivotAxisNode } from './pivot-engine.js';
import type { PivotRowLine, PivotViewOptions, PivotHeaderCell } from './pivot-view-types.js';
import { formAt } from './pivot-view-columns.js';

/** Applies repeat / blank / rowspan rules to the tabular and outline columns. */
export function mergeCells(
  lines: PivotRowLine[],
  o: PivotViewOptions,
  cols: number,
): void {
  for (let col = 0; col < cols; col += 1) {
    let start = -1;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] as PivotRowLine;
      const cell = line.cells[col] as PivotHeaderCell;
      const key = line.trail[col];
      const prev = i > 0 ? (lines[i - 1] as PivotRowLine) : undefined;
      const same =
        !!key &&
        !!prev &&
        prev.trail[col] === key &&
        cell.node === key &&
        line.kind !== 'grand';
      const levelForm = formAt(
        o,
        line.trail[col] ? (line.trail[col] as PivotAxisNode).depth - 1 : 0,
      );
      if (!same || levelForm === 'compact') {
        start = i;
        continue;
      }
      if (o.repeatLabels) continue;
      if (o.mergeCells && levelForm === 'tabular') {
        const head = (lines[start] as PivotRowLine).cells[
          col
        ] as PivotHeaderCell;
        head.rowspan += 1;
        cell.rowspan = 0;
      } else if (levelForm === 'tabular') {
        cell.text = '';
        cell.blank = true;
        cell.toggle = false;
      }
    }
  }
}
