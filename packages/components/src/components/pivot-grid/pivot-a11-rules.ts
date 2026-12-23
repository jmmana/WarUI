/* -------------------------- F21 audit rules ------------------------- */

export interface WarPivotGridA11yViolation {
  rule: string;
  message: string;
  target?: Element;
}


type Violation = WarPivotGridA11yViolation;

/** Flags the first data cell that lacks a row or a column header. */
function getHeaderAssociationViolations(table: Element): Violation[] {
  const hasColHeader = !!table.querySelector('[role="columnheader"]');
  for (const td of table.querySelectorAll('[role="gridcell"]')) {
    const tr = td.closest('tr');
    const hasRowHeader = !!tr?.querySelector('[role="rowheader"]');
    if (!hasColHeader || !hasRowHeader)
      return [
        {
          rule: 'pivot-header-association',
          message: 'A data cell has no row header or no column header',
          target: td,
        },
      ];
  }
  return [];
}

/** Flags treegrid rows without a level and grid rows with treegrid attributes. */
function getTreegridViolations(table: Element): Violation[] {
  const out: Violation[] = [];
  const tree = table.getAttribute('role') === 'treegrid';
  for (const tr of table.querySelectorAll('tbody tr[role="row"]')) {
    const has = tr.hasAttribute('aria-level');
    if (
      tree &&
      !has &&
      !tr.hasAttribute('aria-hidden') &&
      tr.getAttribute('data-kind')
    )
      out.push({
        rule: 'pivot-treegrid-attributes',
        message: 'A treegrid row has no aria-level',
        target: tr,
      });
    if (!tree && (has || tr.hasAttribute('aria-expanded')))
      out.push({
        rule: 'pivot-treegrid-attributes',
        message: 'A grid row carries treegrid attributes',
        target: tr,
      });
  }
  return out;
}

/** Custom pivot rules: header association, treegrid consistency, live region. */
export function getPivotA11yViolations(
  root: ParentNode,
  rootHost?: ParentNode,
): WarPivotGridA11yViolation[] {
  const out: WarPivotGridA11yViolation[] = [];
  const table = root.querySelector(
    'table[role="grid"], table[role="treegrid"]',
  );
  if (!table) return out;
  out.push(...getHeaderAssociationViolations(table));
  out.push(...getTreegridViolations(table));
  const live = (rootHost ?? root).querySelectorAll('[data-a11y-live]');
  if (live.length !== 1)
    out.push({
      rule: 'pivot-live-region',
      message: `Expected one live region, found ${live.length}`,
    });
  return out;
}
