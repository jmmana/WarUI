import type { WarPivotGrid } from './war-pivot-grid.js';
import './war-pivot-grid.js';

export interface Sale {
  id: number;
  region: string;
  category: string;
  revenue: number;
  units: number;
  customerId: string;
  orderDate: Date;
  [key: string]: unknown;
}

const REGIONS = ['North', 'South', 'East', 'West'];
const CATEGORIES = ['Books', 'Games', 'Toys'];

/** A deterministic sales set of `n` records. */
export const sales = (n = 40): Sale[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    region: REGIONS[i % 4] as string,
    category: CATEGORIES[i % 3] as string,
    revenue: ((i * 37) % 100) + 10,
    units: (i % 5) + 1,
    customerId: `c${i % 7}`,
    orderDate: new Date(
      Date.UTC(2023 + (i % 3), (i * 5) % 12, 1 + ((i * 7) % 27)),
    ),
  }));

export const layout = {
  rows: ['region'],
  columns: ['category'],
  values: [{ field: 'revenue', aggregate: 'sum' }],
};

export async function make(
  props: Record<string, unknown> = {},
  data: unknown = sales(),
): Promise<WarPivotGrid> {
  const el = document.createElement('war-pivot-grid');
  Object.assign(el, { data, ...layout }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

export function record(el: Element, name: string): CustomEvent[] {
  const list: CustomEvent[] = [];
  el.addEventListener(name, (e) => list.push(e as CustomEvent));
  return list;
}

export const delay = (ms = 0) => new Promise((r) => setTimeout(r, ms));

/**
 * Polls until the condition holds, so a test waits for the real outcome of an
 * async step and not for a fixed time that a loaded runner can overrun.
 */
export async function until(
  condition: () => boolean,
  timeoutMs = 2000,
): Promise<void> {
  const end = performance.now() + timeoutMs;
  while (!condition() && performance.now() < end) await delay(2);
}

/** Row header labels of the drawn table, in order. */
export const rowLabels = (el: Element): string[] =>
  [
    ...(el.shadowRoot?.querySelectorAll('tbody th[role="rowheader"]') ?? []),
  ].map((th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '');

/** Header cell texts of the drawn table. */
export const headerTexts = (el: Element): string[] =>
  [...(el.shadowRoot?.querySelectorAll('thead th') ?? [])].map(
    (th) => th.textContent?.replace(/[+−]/g, '').trim() ?? '',
  );

export function deepFreeze<T>(v: T): T {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const k of Object.keys(v))
      deepFreeze((v as Record<string, unknown>)[k]);
  }
  return v;
}

export const q = <T extends Element = HTMLElement>(
  el: Element,
  selector: string,
) => el.shadowRoot?.querySelector<T>(selector) ?? null;
export const qa = <T extends Element = HTMLElement>(
  el: Element,
  selector: string,
) => [...(el.shadowRoot?.querySelectorAll<T>(selector) ?? [])];

/** Field ids of one zone of the field list panel. */
export const zoneIds = (el: Element, area: string, bar = false): string[] =>
  qa(el, `${bar ? '.bar-zone' : '.zone'}[data-zone="${area}"] .chip`).map(
    (c) => c.dataset['id'] ?? '',
  );

export async function openPanel(
  props: Record<string, unknown> = {},
  data: unknown = sales(),
): Promise<WarPivotGrid> {
  const el = await make(
    {
      rows: [],
      columns: [],
      values: [],
      ...props,
      fieldList: {
        enabled: true,
        ...(props['fieldList'] as object | undefined),
      },
    },
    data,
  );
  el.showFieldList();
  await el.updateComplete;
  return el;
}

export async function drag(
  el: WarPivotGrid,
  id: string,
  area: string,
  index?: number,
  fromBar = false,
) {
  const source =
    qa(el, `[data-id="${id}"]`)[0] ?? q(el, `[data-field="${id}"]`);
  source?.dispatchEvent(
    new Event('dragstart', { bubbles: true, composed: true }),
  );
  const zone =
    q(el, `${fromBar ? '.bar-zone' : '.zone'}[data-zone="${area}"]`) ??
    q(el, `.zone[data-zone="${area}"]`);
  const target =
    index === undefined
      ? zone
      : (zone?.querySelectorAll('.chip')[index] ?? zone);
  target?.dispatchEvent(
    new Event('drop', { bubbles: true, composed: true, cancelable: true }),
  );
  await el.updateComplete;
}

export async function key(
  el: WarPivotGrid,
  target: Element | null,
  k: string,
  init: KeyboardEventInit = {},
) {
  target?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
}
