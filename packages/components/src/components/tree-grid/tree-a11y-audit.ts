import type {
  TreeAuditViolation,
  AuditReport,
  TreeAuditCriterion,
} from './tree-a11y-types.js';
import { WCAG } from './tree-a11y-labels.js';

/** Selector that identifies an element in an audit violation. */
function auditSelector(el: Element): string {
  const key = (el as HTMLElement).dataset?.['key'];
  return key
    ? `.row[data-key="${key}"]`
    : el.tagName.toLowerCase() +
        (el.getAttribute('role') ? `[role=${el.getAttribute('role')}]` : '');
}

/** Builds an audit violation record for an element. */
export function auditViolation(
  el: Element,
  criterion: string,
  message: string,
): TreeAuditViolation {
  return {
    criterion,
    selector: auditSelector(el),
    message,
    attribution: el.closest('[data-custom-renderer]')
      ? 'custom-renderer'
      : 'core',
  };
}

/** Audits the ARIA attributes and cell roles of one body row. */
function auditRow(r: HTMLElement, bad: AuditReport): void {
  for (const a of [
    'aria-level',
    'aria-setsize',
    'aria-posinset',
    'aria-rowindex',
  ])
    if (!r.hasAttribute(a)) bad(r, '1.3.1', `row is missing ${a}`);
  const pos = Number(r.getAttribute('aria-posinset'));
  const size = Number(r.getAttribute('aria-setsize'));
  if (size > 0 && (pos < 1 || pos > size))
    bad(r, '1.3.1', 'aria-posinset is outside aria-setsize');
  const exp = r.getAttribute('aria-expanded');
  if (exp !== null && exp !== 'true' && exp !== 'false')
    bad(r, '4.1.2', 'aria-expanded must be true or false');
  for (const c of r.children) {
    const role = c.getAttribute('role');
    if (
      c.classList.contains('cell') &&
      role !== 'gridcell' &&
      role !== 'rowheader' &&
      role !== 'columnheader'
    )
      bad(c, '1.3.1', `cell has role "${role ?? 'none'}"`);
  }
}

/** Audits the treegrid structure and returns whether rows were sampled. */
export function auditTreegrid(
  grid: Element,
  maxRows: number,
  bad: AuditReport,
): boolean {
  if (!grid.getAttribute('aria-label') && !grid.getAttribute('aria-labelledby'))
    bad(grid, '4.1.2', 'treegrid has no accessible name');
  const all = [
    ...grid.querySelectorAll<HTMLElement>('.row[role=row][data-key]'),
  ].filter((r) => !r.dataset['context'] && !r.dataset['sticky']);
  const sampled = all.length > maxRows;
  for (const r of sampled ? all.slice(0, maxRows) : all) auditRow(r, bad);
  for (const r of grid.querySelectorAll('[role=row]'))
    if (!r.closest('[role=rowgroup],[role=treegrid],[role=grid]'))
      bad(r, '1.3.1', 'row is not owned by a rowgroup');
  const tabs = [
    ...grid.querySelectorAll<HTMLElement>(
      '.row[data-key] [tabindex="0"], .row[data-key][tabindex="0"]',
    ),
  ];
  if (tabs.length > 1)
    bad(tabs[1]!, '2.4.3', `${tabs.length} body tab stops; expected one`);
  const wrongTree = [
    ...grid.querySelectorAll('[role=treegrid] [role=gridcell]'),
  ].filter((c) => !c.closest('[role=row]'));
  for (const c of wrongTree) bad(c, '1.3.1', 'cell is outside a row');
  return sampled;
}

/** WCAG criteria with pass, fail or manual status for the given violations. */
export function auditCriteria(
  violations: TreeAuditViolation[],
  profile: readonly string[] | undefined,
): TreeAuditCriterion[] {
  const failed = new Set(violations.map((v) => v.criterion));
  return WCAG.filter(([id]) => !profile || profile.includes(id)).map(
    ([id, title, level, coverage]) => ({
      id,
      title,
      level,
      coverage,
      status: failed.has(id)
        ? 'fail'
        : coverage === 'manual'
          ? 'manual'
          : 'pass',
    }),
  );
}
