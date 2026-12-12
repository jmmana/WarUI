import { paginationRange } from './pagination-items.js';
import type { WarPaginationController } from './pagination-controller.js';

/* Small framework-neutral helpers behind the docs/adapter/tooling features. */

// ---- Router integration (A06-F18) ----
export interface WarPaginationRouterAdapter {
  read(): number | undefined;
  write(page: number, mode: 'push' | 'replace'): void;
  subscribe(listener: () => void): () => void;
}

/** Route changes made outside the pager run through `guard`; a veto restores the URL with replace. */
export function warPaginationGuardRouter(
  adapter: WarPaginationRouterAdapter,
  options: {
    getPage: () => number;
    guard: (target: number) => boolean;
    apply: (target: number) => void;
    onCancel?: () => void;
  },
): () => void {
  return adapter.subscribe(() => {
    const target = adapter.read() ?? 1;
    if (target === options.getPage()) return;
    if (options.guard(target)) options.apply(target);
    else {
      adapter.write(options.getPage(), 'replace');
      options.onCancel?.();
    }
  });
}

/** Router and URL sync must not both be enabled. */
export function warPaginationRouterConflict(
  router: boolean,
  urlSync: boolean,
): string | undefined {
  return router && urlSync
    ? 'war-pagination: router integration and URL sync are both enabled; enable only one.'
    : undefined;
}

// ---- Footer range label (A07-F03) ----
export function warPaginationRangeLabel(
  formatter: (info: {
    start: number;
    end: number;
    total: number;
    page: number;
    pageCount: number;
  }) => string,
  page: number,
  pageSize: number,
  total: number,
): string {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  return String(formatter({ start, end, total, page, pageCount }));
}

export function warPaginationForceCompact(width: number): boolean {
  return width < 320;
}

// ---- Row grouping (A07-F13) ----
export type WarPaginationGroupMode =
  'visibleRows' | 'leafRows' | 'topLevelGroups';
export interface WarPaginationGroup {
  name: string;
  rows: number;
  expanded?: boolean;
}

/** Number of pages for grouped data under each counting mode. */
export function warPaginationGroupPageCount(
  groups: readonly WarPaginationGroup[],
  mode: WarPaginationGroupMode,
  pageSize: number,
): number {
  const size = Math.max(1, Math.floor(pageSize));
  let units: number;
  if (mode === 'topLevelGroups') units = groups.length;
  else if (mode === 'leafRows')
    units = groups.reduce((sum, g) => sum + g.rows, 0);
  else
    units = groups.reduce(
      (sum, g) => sum + 1 + (g.expanded === false ? 0 : g.rows),
      0,
    );
  return Math.max(1, Math.ceil(units / size));
}

// ---- Tree data (A07-F14) ----
export function warPaginationRootPageCount(
  rootTotal: number,
  pageSize: number,
): number {
  return Math.max(1, Math.ceil(rootTotal / Math.max(1, pageSize)));
}

/** Expansion state that survives page changes, keyed by node id. */
export function warPaginationExpansionStore() {
  const open = new Set<string>();
  return {
    toggle(id: string): boolean {
      if (open.delete(id)) return false;
      open.add(id);
      return true;
    },
    isOpen: (id: string) => open.has(id),
    ids: () => [...open],
  };
}

// ---- CSS layers (A10-F19) ----
/** Top-level rules of a stylesheet that sit outside any @layer block. */
export function warPaginationUnlayeredRules(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let layerDepth = -1;
  let buffer = '';
  for (const ch of css) {
    if (ch === '{') {
      if (depth === 0 && /^\s*@layer\b/.test(buffer)) layerDepth = 0;
      depth++;
      buffer += ch;
    } else if (ch === '}') {
      depth--;
      buffer += ch;
      if (depth === 0) {
        if (layerDepth !== 0 && buffer.trim()) out.push(buffer.trim());
        layerDepth = -1;
        buffer = '';
      }
    } else if (ch === ';' && depth === 0) {
      buffer = '';
    } else buffer += ch;
  }
  return out;
}

// ---- Tailwind preset (A10-F20) ----
export function warPaginationTailwindPreset(
  tokens: readonly string[],
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const token of tokens)
    map[token.replace(/^--war-/, '')] = `var(${token})`;
  return map;
}

// ---- Headless prop getters (A11-F06) ----
export interface WarPaginationPropsOptions {
  page: number;
  pageCount: number;
  idPrefix?: string;
  label?: string;
  disabledStrategy?: 'disabled' | 'aria-disabled';
  hrefFor?: (page: number) => string;
}
type PropBag = Record<string, string | boolean | undefined>;

export function warPaginationGetRootProps(
  o: WarPaginationPropsOptions,
): PropBag {
  return {
    role: 'navigation',
    'aria-label': o.label ?? 'Pagination',
    id: `${o.idPrefix ?? 'war-pagination'}-root`,
  };
}
export function warPaginationGetItemProps(
  o: WarPaginationPropsOptions,
  target: number,
): PropBag {
  const disabled = target < 1 || target > o.pageCount;
  const strategy = o.disabledStrategy ?? 'disabled';
  return {
    id: `${o.idPrefix ?? 'war-pagination'}-item-${target}`,
    'aria-current': target === o.page ? 'page' : undefined,
    href: o.hrefFor && !disabled ? o.hrefFor(target) : undefined,
    disabled: disabled && strategy === 'disabled' ? true : undefined,
    'aria-disabled':
      disabled && strategy === 'aria-disabled' ? 'true' : undefined,
  };
}
export function warPaginationGetStatusProps(
  o: WarPaginationPropsOptions,
): PropBag {
  return {
    id: `${o.idPrefix ?? 'war-pagination'}-status`,
    role: 'status',
    'aria-live': 'polite',
  };
}

// ---- Subscribable store for framework adapters (A11-F08..F12) ----
export interface WarPaginationStore<S> {
  subscribe(listener: () => void): () => void;
  getSnapshot(): S;
}
/** useSyncExternalStore / Svelte-store / Solid-signal friendly view of a controller. */
export function warPaginationStore(
  controller: WarPaginationController,
): WarPaginationStore<ReturnType<WarPaginationController['getState']>> & {
  /** Svelte store contract: calls back immediately with the value. */
  svelte(
    run: (value: ReturnType<WarPaginationController['getState']>) => void,
  ): () => void;
  listenerCount(): number;
} {
  let count = 0;
  return {
    subscribe(listener) {
      count++;
      const stop = controller.subscribe(() => listener());
      let done = false;
      return () => {
        if (done) return;
        done = true;
        count--;
        stop();
      };
    },
    getSnapshot: () => controller.getState(),
    svelte(run) {
      run(controller.getState());
      return this.subscribe(() => run(controller.getState()));
    },
    listenerCount: () => count,
  };
}

// ---- SSR / hydration (A11-F15) ----
export function warPaginationSerializeState(state: {
  page: number;
  pageSize: number;
  totalItems: number;
  idPrefix: string;
}): string {
  return JSON.stringify(state).replace(/</g, '\\u003c');
}
export function warPaginationHydrate(text: string): {
  page: number;
  pageSize: number;
  totalItems: number;
  idPrefix: string;
} {
  const v = JSON.parse(text) as Record<string, unknown>;
  const n = (x: unknown, d: number) => (Number.isFinite(x) ? Number(x) : d);
  return {
    page: Math.max(1, n(v['page'], 1)),
    pageSize: Math.max(1, n(v['pageSize'], 10)),
    totalItems: Math.max(0, n(v['totalItems'], 0)),
    idPrefix:
      typeof v['idPrefix'] === 'string' ? v['idPrefix'] : 'war-pagination',
  };
}

// ---- Form value (A11-F17) ----
export function warPaginationFormValue(
  name: string,
  page: number,
  disabled = false,
): [string, string] | undefined {
  return disabled || !name ? undefined : [name, String(page)];
}

// ---- Typed pagination (A11-F20) ----
export interface WarPaginationSlice<T> {
  items: readonly T[];
  page: number;
  pageCount: number;
}
export function warPaginationSlice<T>(
  all: readonly T[],
  page: number,
  pageSize: number,
): WarPaginationSlice<T> {
  const pageCount = Math.max(1, Math.ceil(all.length / pageSize));
  const p = Math.min(Math.max(1, page), pageCount);
  return {
    items: all.slice((p - 1) * pageSize, p * pageSize),
    page: p,
    pageCount,
  };
}

// ---- Size budgets (A11-F21, A12-F19, A13-F22) ----
export function warPaginationBudgetReport(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): { name: string; size: number; budget: number; ok: boolean }[] {
  return Object.entries(sizes).map(([name, size]) => {
    const budget = budgets[name] ?? 0;
    return { name, size, budget, ok: size <= budget };
  });
}
/** Names of forbidden modules found in an entry's import list. */
export function warPaginationForbiddenImports(
  imports: readonly string[],
  forbidden: readonly RegExp[],
): string[] {
  return imports.filter((i) => forbidden.some((f) => f.test(i)));
}
export function warPaginationNodeCount(pageCount: number): number {
  return paginationRange(1, pageCount, 1, 1).length + 4;
}

// ---- Memoisation and latest callback (A12-F08) ----
export function warPaginationMemoCount() {
  let key = '';
  let value = 0;
  let computed = 0;
  return {
    get(total: number, size: number): number {
      const next = `${total}:${size}`;
      if (next !== key) {
        key = next;
        value = Math.max(1, Math.ceil(total / size));
        computed++;
      }
      return value;
    },
    computations: () => computed,
  };
}
export function warPaginationLatest<A extends unknown[], R>(
  initial: (...args: A) => R,
) {
  let current = initial;
  return {
    set: (fn: (...args: A) => R) => (current = fn),
    call: (...args: A) => current(...args),
  };
}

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
function pageOf(el: Element): number {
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

// ---- Visual baselines, parity, migration, changelog (A13-F14, F18, F19, F20) ----
export function warPaginationBaselineMatrix(
  axes: Record<string, readonly string[]>,
): Record<string, string>[] {
  return Object.entries(axes).reduce<Record<string, string>[]>(
    (acc, [key, values]) =>
      acc.flatMap((c) => values.map((v) => ({ ...c, [key]: v }))),
    [{}],
  );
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
