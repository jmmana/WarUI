import type { PivotHeaderCell, PivotViewOptions, WarPivotGridLayoutForm, WarPivotGridTotalPlacement } from './pivot-view-types.js';

export const fill = (n: number): PivotHeaderCell[] =>
  Array.from({ length: n }, () => ({
    node: undefined,
    text: '',
    rowspan: 1,
    colspan: 1,
    depth: 0,
    toggle: false,
    blank: true,
  }));


/** The form that applies from a given row-field level. */
export function formAt(
  o: PivotViewOptions,
  level: number,
): WarPivotGridLayoutForm {
  const field = o.rowFields[level];
  return (field && o.fieldOptions[field]?.layoutForm) || o.form;
}


/** The header columns the layout renders. */
export function headerColumns(o: PivotViewOptions): number {
  const forms = o.rowFields.map((_f, i) => formAt(o, i));
  if (!forms.length) return 1;
  // each non-compact level gets its own column; adjacent compact levels share one
  let n = 0;
  forms.forEach((f, i) => {
    if (f !== 'compact' || forms[i - 1] !== 'compact') n += 1;
  });
  return Math.max(1, n);
}


export function columnOf(o: PivotViewOptions, level: number): number {
  let n = -1;
  for (let i = 0; i <= level; i += 1) {
    const f = formAt(o, i);
    if (f !== 'compact' || formAt(o, i - 1) !== 'compact' || i === 0) n += 1;
  }
  return Math.max(0, n);
}


export function subtotalsFor(
  o: PivotViewOptions,
  level: number,
): WarPivotGridTotalPlacement {
  const field = o.rowFields[level];
  const own = field ? o.fieldOptions[field]?.subtotals : undefined;
  if (own) return own;
  if (o.subtotals) return o.subtotals;
  return formAt(o, level) === 'tabular' ? 'bottom' : 'top';
}
