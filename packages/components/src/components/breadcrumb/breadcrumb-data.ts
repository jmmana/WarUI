import type { WarBreadcrumbItem } from './war-breadcrumb.js';
import { hierarchyTrail, urlTrail } from './breadcrumb-path.js';

export type BreadcrumbAdapter = (data: unknown) => WarBreadcrumbItem[];

const adapters = new Map<string, BreadcrumbAdapter>();

/** Adds or replaces a named adapter that turns source data into steps. */
export function registerAdapter(
  name: string,
  adapter: BreadcrumbAdapter,
): void {
  adapters.set(name, adapter);
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

registerAdapter('url', (data) =>
  typeof data === 'string' ? urlTrail(data, {}) : [],
);
registerAdapter('list', (data) =>
  Array.isArray(data)
    ? data.map((entry): WarBreadcrumbItem => {
        if (typeof entry === 'string') return { label: entry };
        const record = asRecord(entry);
        const label = record.label ?? record.name ?? record.title;
        const href = record.href ?? record.url;
        return {
          label: typeof label === 'string' ? label : '',
          ...(typeof href === 'string' ? { href } : {}),
        };
      })
    : [],
);
registerAdapter('json-ld', (data) => {
  const list = asRecord(data).itemListElement;
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => asRecord(entry))
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
    .map((entry): WarBreadcrumbItem => {
      const item = asRecord(entry.item);
      const label = entry.name ?? item.name;
      const href = typeof entry.item === 'string' ? entry.item : item['@id'];
      return {
        label: typeof label === 'string' ? label : '',
        ...(typeof href === 'string' ? { href } : {}),
      };
    });
});
registerAdapter('tree', (data) => {
  const record = asRecord(data);
  const nodes = record.nodes;
  return Array.isArray(nodes) && record.current !== undefined
    ? hierarchyTrail(
        nodes as readonly Record<string, unknown>[],
        record.current as string | number,
        'id',
        'parentId',
      ).items
    : [];
});
registerAdapter('filesystem', (data) =>
  typeof data === 'string'
    ? data
        .split(/[\\/]+/)
        .filter(Boolean)
        .map((label) => ({ label }))
    : [],
);

/** Steps for a named adapter or a function; an unknown name gives no steps. */
export function runAdapter(
  adapter: string | BreadcrumbAdapter | undefined,
  data: unknown,
): WarBreadcrumbItem[] {
  const run =
    typeof adapter === 'function' ? adapter : adapters.get(adapter ?? '');
  try {
    return run ? run(data) : [];
  } catch {
    return [];
  }
}

export function adapterNames(): string[] {
  return [...adapters.keys()];
}

/** schema.org BreadcrumbList for the steps; relative links use the base. */
export function buildJsonLd(
  items: readonly WarBreadcrumbItem[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: item.href } : {}),
    })),
  };
}

/** Title text: `{current}` is the last step, `{trail}` all steps joined by the separator. */
export function formatTitle(
  items: readonly WarBreadcrumbItem[],
  template: string,
  separator: string,
): string {
  const labels = items.map((item) => item.label);
  return (template || '{trail}')
    .replaceAll('{current}', labels.at(-1) ?? '')
    .replaceAll('{trail}', [...labels].reverse().join(separator));
}

function withoutHref(item: WarBreadcrumbItem): WarBreadcrumbItem {
  const copy = { ...item };
  delete copy.href;
  return copy;
}

export type DeniedPolicy = 'hide' | 'dim' | 'text';

export function applyPermissions(
  items: readonly WarBreadcrumbItem[],
  canAccess:
    ((permission: string, item: WarBreadcrumbItem) => boolean) | undefined,
  policy: DeniedPolicy,
): WarBreadcrumbItem[] {
  if (!canAccess) return [...items];
  const out: WarBreadcrumbItem[] = [];
  for (const item of items) {
    const permission = (item as { permission?: string }).permission;
    if (!permission || canAccess(permission, item)) {
      out.push(item);
      continue;
    }
    if (policy === 'hide') continue;
    const rest = withoutHref(item);
    out.push(policy === 'dim' ? { ...rest, disabled: true } : rest);
  }
  return out;
}

/** Completed steps link, the current one is marked and later ones are locked. */
export function stepsTrail(
  items: readonly WarBreadcrumbItem[],
  current: number,
  allowJump: boolean,
  lockedReason: string,
): WarBreadcrumbItem[] {
  return items.map((item, index) => {
    if (index < current) {
      const { href, ...rest } = item;
      return {
        ...(allowJump && href ? { href } : {}),
        ...rest,
        icon: '✓',
        iconPosition: 'before',
      };
    }
    if (index === current) return { ...item, current: true };
    return {
      ...withoutHref(item),
      disabled: true,
      disabledReason: lockedReason,
    };
  });
}

export type RootStyle = 'posix' | 'windows' | 'url';

export function filesystemTrail(
  items: readonly WarBreadcrumbItem[],
  rootLabel: string,
  style: RootStyle,
): WarBreadcrumbItem[] {
  const root =
    rootLabel ||
    (style === 'windows' ? 'C:' : style === 'url' ? 'https://' : '/');
  return [{ label: root }, ...items];
}

export function fileSeparator(style: RootStyle, fallback: string): string {
  return style === 'windows' ? '\\' : style === 'posix' ? '/' : fallback;
}

/** Steps of the history type: the pages visited, newest last, without repeats. */
export function addVisit(
  history: readonly WarBreadcrumbItem[],
  item: WarBreadcrumbItem,
  limit: number,
): WarBreadcrumbItem[] {
  const key = item.href ?? item.label;
  const next = history.filter((entry) => (entry.href ?? entry.label) !== key);
  next.push(item);
  return limit > 0 ? next.slice(-limit) : next;
}

export function pickPath(
  paths: Readonly<Record<string, readonly WarBreadcrumbItem[]>>,
  strategy: 'arrival' | 'canonical',
  entry: string,
  canonical: string,
): WarBreadcrumbItem[] | undefined {
  const key = strategy === 'arrival' && entry in paths ? entry : canonical;
  return paths[key] ? [...paths[key]] : undefined;
}

export type StorageKind = 'local' | 'session' | 'memory';
const memory = new Map<string, string>();

function backend(kind: StorageKind) {
  try {
    if (kind === 'local') return globalThis.localStorage;
    if (kind === 'session') return globalThis.sessionStorage;
  } catch {
    /* storage blocked */
  }
  return {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
  };
}

export function saveTrail(
  kind: StorageKind,
  key: string,
  items: readonly WarBreadcrumbItem[],
): void {
  try {
    backend(kind).setItem(
      key,
      JSON.stringify(
        items.map(({ label, href }) => ({ label, ...(href ? { href } : {}) })),
      ),
    );
  } catch {
    /* quota or blocked */
  }
}

export function loadTrail(
  kind: StorageKind,
  key: string,
): WarBreadcrumbItem[] | undefined {
  try {
    const raw = backend(kind).getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    return Array.isArray(parsed)
      ? parsed
          .filter(
            (entry): entry is Record<string, unknown> =>
              typeof entry === 'object' && entry !== null,
          )
          .map((entry): WarBreadcrumbItem => ({
            label: typeof entry.label === 'string' ? entry.label : '',
            ...(typeof entry.href === 'string' ? { href: entry.href } : {}),
          }))
      : undefined;
  } catch {
    return undefined;
  }
}
