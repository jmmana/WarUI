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

export type PropBag = Record<string, string | boolean | undefined>;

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
