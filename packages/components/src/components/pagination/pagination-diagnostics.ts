import { stateMatrix } from '../../base/reliability-kit.js';

// ---- Diagnostics (A12-F20) ----
export const warPaginationDiagnosticCodes = {
  WP001: 'page is outside the page range and was clamped',
  WP002: 'pageSize must be a positive whole number',
} as const;

export type WarPaginationDiagnosticCode =
  keyof typeof warPaginationDiagnosticCodes;

export function warPaginationDiagnostics(
  onDiagnostic: (code: WarPaginationDiagnosticCode, message: string) => void,
  enabled = true,
) {
  const seen = new Set<string>();
  return (code: WarPaginationDiagnosticCode) => {
    if (!enabled || seen.has(code)) return;
    seen.add(code);
    onDiagnostic(code, warPaginationDiagnosticCodes[code]);
  };
}

// ---- Docs tooling (A13-F03, F04, F09) ----
/** Attributes that differ from the defaults, in a stable order. */
export function warPaginationNonDefaults(
  attrs: Record<string, string>,
  defaults: Record<string, string>,
): [string, string][] {
  return Object.entries(attrs)
    .filter(([k, v]) => defaults[k] !== v)
    .sort(([a], [b]) => a.localeCompare(b));
}

export function warPaginationApiDrift(
  actual: readonly string[],
  documented: readonly string[],
): { missing: string[]; extra: string[] } {
  return {
    missing: actual.filter((x) => !documented.includes(x)),
    extra: documented.filter((x) => !actual.includes(x)),
  };
}

export interface WarPaginationAuditIssue {
  rule: string;
  impact: 'serious' | 'moderate';
  help: string;
}

export function warPaginationAudit(
  root: ParentNode,
): WarPaginationAuditIssue[] {
  const issues: WarPaginationAuditIssue[] = [];
  const nav = root.querySelector('nav');
  if (!nav?.getAttribute('aria-label') && !nav?.getAttribute('aria-labelledby'))
    issues.push({
      rule: 'landmark-unique',
      impact: 'moderate',
      help: 'The navigation landmark needs an accessible name.',
    });
  if (root.querySelectorAll('[aria-current]').length > 1)
    issues.push({
      rule: 'aria-current-single',
      impact: 'serious',
      help: 'Only one item may be the current page.',
    });
  return issues;
}

// ---- Query helpers and harness (A13-F12, F13) ----
export function pageOf(el: Element): number {
  return Number(el.getAttribute('data-page') ?? el.textContent);
}

export function warPaginationQuery(root: ParentNode) {
  const items = () => [
    ...root.querySelectorAll<HTMLElement>('[data-part^="item-"]'),
  ];
  const part = (name: string) =>
    root.querySelector<HTMLElement>(`[data-part="item-${name}"]`);
  const pages = () => items().filter((i) => i.dataset['part'] === 'item-page');
  return {
    getCurrentPage(): number | undefined {
      const el = pages().find((i) => i.hasAttribute('aria-current'));
      return el ? pageOf(el) : undefined;
    },
    getVisibleTokens(): string[] {
      return items().map((i) => (i.dataset['part'] ?? '').slice(5));
    },
    clickPage(n: number) {
      const el = pages().find((i) => pageOf(i) === n);
      if (!el) throw new Error(`Page ${n} is not currently visible.`);
      el.click();
    },
    clickNext: () => part('next')?.click(),
    clickPrev: () => part('previous')?.click(),
    isDisabled(name: string): boolean {
      const el = part(name);
      return (
        !!el &&
        (el.hasAttribute('disabled') ||
          el.getAttribute('aria-disabled') === 'true')
      );
    },
  };
}

export function createWarPaginationHarness(
  root: ParentNode,
  settle: () => Promise<unknown> = () => Promise.resolve(),
) {
  const q = warPaginationQuery(root);
  return {
    getCurrentPage: () => q.getCurrentPage(),
    getTokens: () => q.getVisibleTokens(),
    isPrevDisabled: () => q.isDisabled('previous'),
    async goTo(n: number) {
      q.clickPage(n);
      await settle();
    },
    async next() {
      q.clickNext();
      await settle();
    },
  };
}

/** Cartesian product of state axes for visual baselines. */
export function warPaginationBaselineMatrix(
  axes: Record<string, readonly string[]>,
): Record<string, string>[] {
  return stateMatrix(axes);
}

export function warPaginationDiffExceeds(
  changedPixels: number,
  totalPixels: number,
  threshold: number,
): boolean {
  return totalPixels > 0 && changedPixels / totalPixels > threshold;
}

export function warPaginationParity(
  adapters: Record<string, (input: number) => number>,
  contract: readonly { input: number; expected: number }[],
): Record<string, { passed: number; failed: number }> {
  const out: Record<string, { passed: number; failed: number }> = {};
  for (const [name, run] of Object.entries(adapters)) {
    const r = { passed: 0, failed: 0 };
    for (const c of contract)
      if (run(c.input) === c.expected) r.passed++;
      else r.failed++;
    out[name] = r;
  }
  return out;
}

export function warPaginationTranslateConfig(input: Record<string, number>): {
  config: Record<string, number>;
  unmapped: string[];
} {
  const config: Record<string, number> = {};
  const unmapped: string[] = [];
  for (const [key, value] of Object.entries(input)) {
    if (key === 'offset') continue;
    if (key === 'limit') config['pageSize'] = value;
    else if (key === 'total') config['totalItems'] = value;
    else if (key === 'current') config['page'] = value;
    else unmapped.push(key);
  }
  if ('offset' in input && input['limit'])
    config['page'] = Math.floor(input['offset'] / input['limit']) + 1;
  return { config, unmapped };
}

export function warPaginationBehaviourDiff(
  before: readonly string[],
  after: readonly string[],
): { added: string[]; removed: string[] } {
  return {
    added: after.filter((x) => !before.includes(x)),
    removed: before.filter((x) => !after.includes(x)),
  };
}
