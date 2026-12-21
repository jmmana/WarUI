import { transferPath, transferText, type TransferEntry } from './transfer-model.js';
import { transferCollator } from './transfer-search.js';

export interface TransferSortKey {
  field?: string;
  direction?: 'asc' | 'desc';
  type?: 'string' | 'number' | 'date' | 'natural';
  comparator?: (a: TransferEntry, b: TransferEntry) => number;
}

export interface TransferSortOptions {
  locale?: string;
  collation?: Intl.CollatorOptions;
  nullsPosition?: 'first' | 'last';
  comparator?: (a: TransferEntry, b: TransferEntry) => number;
}

/** Gets sort value. */
export function getSortValue(e: TransferEntry, field: string | undefined): unknown {
  if (!field || field === 'label') return e.label;
  return transferPath(e.item, field);
}

/** A stable sorted copy of the entries. */
/** Compares two entries on one sort key, returning 0 when they tie. */
export function getCompareTransferEntriesByKey(
  a: TransferEntry,
  b: TransferEntry,
  key: TransferSortKey,
  o: TransferSortOptions,
): number {
  const sign = key.direction === 'desc' ? -1 : 1;
  const cmp =
    key.comparator ??
    (key.field === undefined && o.comparator ? o.comparator : undefined);
  if (cmp) return cmp(a, b) * sign;
  const va = getSortValue(a, key.field);
  const vb = getSortValue(b, key.field);
  const na = va === undefined || va === null || va === '';
  const nb = vb === undefined || vb === null || vb === '';
  if (na || nb) {
    if (na && nb) return 0;
    const first = o.nullsPosition === 'first';
    return na === first ? -1 : 1;
  }
  let r = 0;
  if (key.type === 'number') r = Number(va) - Number(vb);
  else if (key.type === 'date')
    r =
      new Date(va as string | number).getTime() -
      new Date(vb as string | number).getTime();
  else {
    const options: Intl.CollatorOptions = {
      ...o.collation,
      ...(key.type === 'natural' ? { numeric: true } : {}),
    };
    r = transferCollator(o.locale, options).compare(
      transferText(va),
      transferText(vb),
    );
  }
  return r * sign;
}

/** Gets transfer sort entries. */
export function getTransferSortEntries(
  entries: readonly TransferEntry[],
  keys: readonly TransferSortKey[],
  o: TransferSortOptions = {},
): TransferEntry[] {
  if (!keys.length && !o.comparator) return [...entries];
  const list = keys.length ? keys : [{}];
  const compare = (a: TransferEntry, b: TransferEntry): number => {
    for (const key of list) {
      const r = getCompareTransferEntriesByKey(a, b, key, o);
      if (r) return r;
    }
    return 0;
  };
  return entries
    .map((e, i) => [e, i] as const)
    .sort((x, y) => compare(x[0], y[0]) || x[1] - y[1])
    .map((x) => x[0]);
}
