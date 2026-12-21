import type { WarPivotGridCellAriaContext, WarPivotGridA11yExtended, WarPivotGridSortCycle } from './pivot-a11-types.js';
import { type WarPivotGridA11yBundle, getA11yText } from './pivot-a11-locale.js';

/* --------------------------- F08/F15 cell names --------------------- */

/** Builds the accessible name of a pivot cell from its context. */
export function getCellAccessibleName(
  ctx: WarPivotGridCellAriaContext,
  o: Pick<
    WarPivotGridA11yExtended,
    'cellAriaVerbosity' | 'cellAriaLabel' | 'emptyCellText' | 'errorCellText'
  >,
  bundle: WarPivotGridA11yBundle,
  abbreviatedUnit?: string,
): { name: string; description?: string } {
  if (o.cellAriaLabel) return { name: o.cellAriaLabel(ctx) };
  if (ctx.error) {
    return {
      name: o.errorCellText ?? bundle.error ?? 'Error',
      description: ctx.error,
    };
  }
  if (ctx.empty)
    return { name: o.emptyCellText ?? bundle.noValue ?? 'No value' };
  const v = o.cellAriaVerbosity ?? 'standard';
  let name = ctx.formatted;
  if (v !== 'minimal' && abbreviatedUnit) {
    name = getA11yText(bundle, 'unitSpelled', {
      value: name,
      unit: abbreviatedUnit,
    });
  }
  if (v === 'detailed') {
    name = `${name}, ${getA11yText(bundle, 'measureLabel', { measure: ctx.measure, aggregate: ctx.aggregate })}`;
    if (ctx.showAs) name += `, ${ctx.showAs}`;
  }
  return { name };
}


/** A sign or parentheses so negatives never rely on colour alone. */
export function getNegativeCue(
  value: number,
  formatted: string,
  style: 'minus' | 'parentheses' = 'minus',
): string {
  if (!(value < 0)) return formatted;
  if (/^[-−(]/.test(formatted.trim())) return formatted;
  return style === 'parentheses' ? `(${formatted})` : `−${formatted}`;
}


/* ------------------------------- F13 sort --------------------------- */

export type WarPivotGridSortState = 'ascending' | 'descending' | 'none';


/** Returns the sort state that follows the current one in the sort cycle. */
export function getNextSortState(
  cycle: WarPivotGridSortCycle | undefined,
  current: WarPivotGridSortState,
): WarPivotGridSortState {
  if (current === 'none') return 'ascending';
  if (current === 'ascending') return 'descending';
  return cycle === 'asc-desc-none' ? 'none' : 'ascending';
}


/** Exactly one column header carries aria-sort; others have none. */
export function getSortAria(
  active: { key: string; direction: 'asc' | 'desc' } | undefined,
  key: string,
): 'ascending' | 'descending' | undefined {
  if (!active || active.key !== key) return undefined;
  return active.direction === 'asc' ? 'ascending' : 'descending';
}
