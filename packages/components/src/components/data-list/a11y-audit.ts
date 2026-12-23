import { toText } from './text.js';

// ----------------------------------------------------------------- self-check

export interface WarDataListA11yIssue {
  rule: string;
  message: string;
  criterion: string;
  element?: string;
}


export interface WarDataListA11yReport {
  passed: boolean;
  issues: WarDataListA11yIssue[];
  checked: number;
}


/** Structural WCAG checks over rendered items; geometry checks only run when rects are non-empty. */
export function auditItems(
  items: readonly {
    role: string | null;
    name: string;
    tabindex: string | null;
    width: number;
    height: number;
    label: string;
  }[],
  options: { minTarget?: number; expectRole?: string } = {},
): WarDataListA11yReport {
  const issues: WarDataListA11yIssue[] = [];
  const minimum = options.minTarget ?? 24;
  const tabbable = items.filter((i) => i.tabindex === '0').length;
  items.forEach((item) => {
    if (!item.name.trim())
      issues.push({
        rule: 'name',
        message: 'Item has no accessible name',
        criterion: '4.1.2',
        element: item.label,
      });
    if (options.expectRole && item.role !== options.expectRole)
      issues.push({
        rule: 'role',
        message: `Expected role ${options.expectRole}, found ${toText(item.role)}`,
        criterion: '4.1.2',
        element: item.label,
      });
    if (
      item.width > 0 &&
      item.height > 0 &&
      (item.width < minimum || item.height < minimum)
    )
      issues.push({
        rule: 'target-size',
        message: `Target is smaller than ${minimum}px`,
        criterion: '2.5.8',
        element: item.label,
      });
  });
  if (items.length > 1 && tabbable === 0)
    issues.push({
      rule: 'focusable',
      message: 'No item is reachable with the keyboard',
      criterion: '2.1.1',
    });
  return { passed: issues.length === 0, issues, checked: items.length };
}
