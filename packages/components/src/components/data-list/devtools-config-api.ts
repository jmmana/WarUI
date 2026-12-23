export type WarDataListFieldPath<T> = {
  [K in keyof T & string]: T[K] extends readonly unknown[]
    ? K
    : T[K] extends object
      ? K | `${K}.${WarDataListFieldPath<T[K]>}`
      : K;
}[keyof T & string];


export interface WarDataListTypedItemEvent<T> {
  item: T;
  index: number;
  key: PropertyKey;
}


export interface WarDataListTypedConfig<T> {
  data: readonly T[];
  itemKey: (keyof T & string) | ((item: T) => PropertyKey);
  sortField?: WarDataListFieldPath<T>;
  filterField?: WarDataListFieldPath<T>;
  groupBy?: WarDataListFieldPath<T> | ((item: T) => string);
  itemTemplate?: (
    ctx: WarDataListTypedItemEvent<T> & { selected: boolean },
  ) => string;
  headerTemplate?: (ctx: { count: number }) => string;
  footerTemplate?: (ctx: { count: number }) => string;
  emptyTemplate?: () => string;
  loadingTemplate?: () => string;
  onItemClick?: (event: WarDataListTypedItemEvent<T>) => void;
}


/** Identity helper that lets TypeScript infer the item type from `data`. */
export function defineDataListConfig<T>(
  config: WarDataListTypedConfig<T>,
): WarDataListTypedConfig<T> {
  return config;
}


export function resolveKey<T>(
  config: Pick<WarDataListTypedConfig<T>, 'itemKey'>,
  item: T,
): PropertyKey {
  return typeof config.itemKey === 'function'
    ? config.itemKey(item)
    : (item[config.itemKey] as PropertyKey);
}


export function getByPath(value: unknown, path: string): unknown {
  let current = value;
  for (const part of path.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}


export type WarDataListStability =
  'stable' | 'beta' | 'experimental' | 'deprecated';


export interface WarDataListApiEntry {
  name: string;
  tier: WarDataListStability;
  since: string;
  note?: string;
}


export const WAR_DATA_LIST_API: readonly WarDataListApiEntry[] = [
  { name: 'items', tier: 'stable', since: '0.1.0' },
  { name: 'itemKey', tier: 'stable', since: '0.1.0' },
  { name: 'selectionMode', tier: 'stable', since: '0.1.0' },
  { name: 'virtualize', tier: 'beta', since: '0.2.0' },
  { name: 'applyOps', tier: 'beta', since: '0.4.0' },
  { name: 'runOffThread', tier: 'experimental', since: '0.4.0' },
  {
    name: 'onSelect',
    tier: 'deprecated',
    since: '0.1.0',
    note: 'Use the selection-change event.',
  },
];


export function filterApi(
  tiers: readonly WarDataListStability[],
  entries: readonly WarDataListApiEntry[] = WAR_DATA_LIST_API,
): WarDataListApiEntry[] {
  return entries.filter((entry) => tiers.includes(entry.tier));
}


export function apiReferenceJson(
  entries: readonly WarDataListApiEntry[] = WAR_DATA_LIST_API,
): string {
  return JSON.stringify({ schema: 1, entries }, null, 2);
}
