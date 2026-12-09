/** Sorting of the library cards, shared by the page and the browser. */
export type SortKey = 'number' | 'progress' | 'name' | 'status';
export const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: 'number', label: 'Number' },
  { value: 'progress', label: 'Progress' },
  { value: 'name', label: 'Name' },
  { value: 'status', label: 'Status' },
];

export interface Sortable {
  number: number;
  name: string;
  pct: number;
  status: string;
}
const STATUS_ORDER = ['available', 'progress', 'planned'];

export function compare(key: SortKey): (a: Sortable, b: Sortable) => number {
  return (a, b) => {
    const by =
      key === 'progress'
        ? b.pct - a.pct
        : key === 'name'
          ? a.name.localeCompare(b.name)
          : key === 'status'
            ? STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
            : 0;
    return by || a.number - b.number;
  };
}
