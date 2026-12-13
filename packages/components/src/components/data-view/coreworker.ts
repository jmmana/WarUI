import type { CoreSort } from './corestate.js';

type Row = Record<string, unknown>;

export interface FilterSpec {
  field: string;
  op: 'eq' | 'contains' | 'gt' | 'lt' | 'in';
  value: unknown;
}
export interface WorkerOptions {
  /** Below this many rows work stays on the main thread. */
  threshold?: number;
  /** Worker script URL; defaults to an inline worker. */
  url?: string;
  poolSize?: number;
  /** Rows handled per main-thread slice when no Worker exists. */
  sliceSize?: number;
  onEvent?: (
    event: 'sort-start' | 'sort-end' | 'filter-start' | 'filter-end',
    detail: Record<string, unknown>,
  ) => void;
}

const compareValues = (a: unknown, b: unknown): number =>
  a === b
    ? 0
    : a == null
      ? 1
      : b == null
        ? -1
        : (a as number) < (b as number)
          ? -1
          : 1;

/** Pure kernels shared by the worker body and the main-thread fallback. */
export function sortOrder(items: Row[], sorts: CoreSort[]): number[] {
  const order = items.map((_, i) => i);
  order.sort((x, y) => {
    for (const { field, direction } of sorts) {
      const c = compareValues(items[x]![field], items[y]![field]);
      if (c) return direction === 'desc' ? -c : c;
    }
    return x - y;
  });
  return order;
}

export function matches(item: Row, spec: FilterSpec): boolean {
  const value = item[spec.field];
  if (spec.op === 'eq') return value === spec.value;
  if (spec.op === 'gt') return (value as number) > (spec.value as number);
  if (spec.op === 'lt') return (value as number) < (spec.value as number);
  if (spec.op === 'in')
    return Array.isArray(spec.value) && spec.value.includes(value);
  return (typeof value === 'string' ? value : JSON.stringify(value ?? ''))
    .toLowerCase()
    .includes((typeof spec.value === 'string' ? spec.value : JSON.stringify(spec.value ?? '')).toLowerCase());
}

const WORKER_SOURCE = `
const cmp=(a,b)=>a===b?0:a==null?1:b==null?-1:a<b?-1:1;
self.onmessage=(e)=>{const{id,kind,items,spec}=e.data;
if(kind==='sort'){const o=items.map((_,i)=>i);o.sort((x,y)=>{for(const{field,direction}of spec){const c=cmp(items[x][field],items[y][field]);if(c)return direction==='desc'?-c:c}return x-y});self.postMessage({id,result:o})}
else{const out=[];items.forEach((item,i)=>{const v=item[spec.field];const m=spec.op==='eq'?v===spec.value:spec.op==='gt'?v>spec.value:spec.op==='lt'?v<spec.value:spec.op==='in'?Array.isArray(spec.value)&&spec.value.includes(v):String(v??'').toLowerCase().includes(String(spec.value??'').toLowerCase());if(m)out.push(i)});self.postMessage({id,result:out})}};`;

const tick = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

export class OffMainThread {
  private workers: Worker[] = [];
  private seq = 0;
  private latest = { sort: 0, filter: 0 };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending: ((value: undefined) => void) | undefined;
  private filteredCount = 0;
  busy = false;

  constructor(readonly options: WorkerOptions = {}) {}

  private get threshold(): number {
    return this.options.threshold ?? 5000;
  }

  private worker(): Worker | undefined {
    if (typeof Worker === 'undefined') return undefined;
    const size = this.options.poolSize ?? 1;
    if (this.workers.length < size) {
      const url =
        this.options.url ??
        URL.createObjectURL(
          new Blob([WORKER_SOURCE], { type: 'text/javascript' }),
        );
      this.workers.push(new Worker(url));
    }
    return this.workers[this.seq % this.workers.length];
  }

  private async run<T>(
    kind: 'sort' | 'filter',
    items: Row[],
    spec: unknown,
  ): Promise<T | undefined> {
    const id = ++this.seq;
    this.latest[kind] = id;
    const worker = items.length >= this.threshold ? this.worker() : undefined;
    if (worker)
      return new Promise<T | undefined>((resolve) => {
        const listener = (
          event: MessageEvent<{ id: number; result: T }>,
        ): void => {
          if (event.data.id !== id) return;
          worker.removeEventListener('message', listener);
          resolve(this.latest[kind] === id ? event.data.result : undefined);
        };
        worker.addEventListener('message', listener);
        worker.postMessage({ id, kind, items, spec });
      });
    if (items.length < this.threshold) {
      return (
        kind === 'sort'
          ? sortOrder(items, spec as CoreSort[])
          : items.flatMap((item, i) =>
              matches(item, spec as FilterSpec) ? [i] : [],
            )
      ) as T;
    }
    const slice = this.options.sliceSize ?? 2000;
    const out: number[] = [];
    if (kind === 'sort') {
      await tick();
      if (this.latest[kind] !== id) return undefined;
      return sortOrder(items, spec as CoreSort[]) as T;
    }
    for (let start = 0; start < items.length; start += slice) {
      if (this.latest[kind] !== id) return undefined;
      items.slice(start, start + slice).forEach((item, i) => {
        if (matches(item, spec as FilterSpec)) out.push(start + i);
      });
      await tick();
    }
    return out as T;
  }

  /** Sorts off the main thread; a newer call cancels this one (it resolves undefined). */
  async sort<T extends Row>(
    items: T[],
    sorts: CoreSort[],
    element?: HTMLElement,
  ): Promise<T[] | undefined> {
    this.options.onEvent?.('sort-start', { count: items.length });
    this.busy = true;
    element?.setAttribute('aria-busy', 'true');
    const order = await this.run<number[]>('sort', items, sorts);
    const current = order !== undefined;
    if (this.latest.sort === this.seq || current) {
      this.busy = false;
      element?.removeAttribute('aria-busy');
    }
    this.options.onEvent?.('sort-end', { cancelled: !current });
    return order?.map((i) => items[i]!);
  }

  /** Filters after the debounce; superseded calls resolve undefined. */
  filter<T extends Row>(
    items: T[],
    spec: FilterSpec,
    debounceMs = 0,
  ): Promise<T[] | undefined> {
    clearTimeout(this.timer);
    this.pending?.(undefined);
    return new Promise((resolve) => {
      this.pending = resolve;
      this.timer = setTimeout(() => {
        this.options.onEvent?.('filter-start', { count: items.length });
        void this.run<number[]>('filter', items, spec).then((indexes) => {
          if (indexes) this.filteredCount = indexes.length;
          this.options.onEvent?.('filter-end', {
            cancelled: !indexes,
            count: indexes?.length,
          });
          resolve(indexes?.map((i) => items[i]!));
        });
      }, debounceMs);
      if (debounceMs > 0) this.latest.filter = ++this.seq;
    });
  }

  getFilteredCount(): number {
    return this.filteredCount;
  }

  terminate(): void {
    clearTimeout(this.timer);
    for (const worker of this.workers) worker.terminate();
    this.workers = [];
  }
}
