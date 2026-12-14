import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-pivot-grid',
  names: {
    html: 'war-pivot-grid',
    react: 'WarPivotGrid',
    angular: 'war-pivot-grid-angular',
    vue: 'WarPivotGrid',
    blazor: 'WarPivotGrid',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type PivotGridElement = HTMLElement &
  Record<string, unknown> & {
    getCellValue(row?: string[], col?: string[], value?: number): unknown;
    getCellRecords(
      row?: string[],
      col?: string[],
      options?: unknown,
    ): unknown[];
    expandMember(path: string[]): void;
    collapseMember(path: string[]): void;
    expandAll(): void;
    collapseAll(): void;
    setData(records: unknown[], options?: unknown): void;
    applyChanges(changes: unknown): unknown;
    reload(): Promise<void>;
    cancelLoad(): void;
    pauseStream(): void;
    resumeStream(): void;
    getInferredSchema(): Record<string, unknown>;
    getDataQualityReport(): unknown;
    getPerformanceReport(): unknown;
    getHierarchyMembers(name: string, path?: string[]): unknown;
    result?: { recordCount: number };
  };

export interface PivotScenario {
  attributes?: readonly Attribute[];
  data?: readonly unknown[];
  props?: Record<string, unknown>;
  actions?: Record<
    string,
    (element: PivotGridElement) => void | Promise<void>
  >;
  events?: readonly string[];
  state?: (element: PivotGridElement) => string;
}

const REGIONS = ['North', 'South', 'East', 'West'];
const CATEGORIES = ['Books', 'Games', 'Toys'];

/** A deterministic set of sales records. */
export function pivotSales(n = 48): Record<string, unknown>[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    region: REGIONS[i % 4],
    category: CATEGORIES[i % 3],
    revenue: ((i * 37) % 100) + 10,
    cost: ((i * 17) % 60) + 5,
    units: (i % 5) + 1,
    customerId: `c${i % 7}`,
    orderDate: new Date(
      Date.UTC(2023 + (i % 3), (i * 5) % 12, 1 + ((i * 7) % 27)),
    ),
  }));
}

export const pivotLayout = {
  rows: ['region'],
  columns: ['category'],
  values: [{ field: 'revenue', aggregate: 'sum' }],
};

export const pivotRawStrings = [
  { when: '2024-01-05', amount: '1,200.50', paid: 'true', note: 'first' },
  { when: '2024-02-11', amount: '300', paid: 'false', note: 'second' },
  { when: '2024-03-09', amount: '45.25', paid: 'true', note: 'third' },
];

export const pivotGeo = [
  { country: 'US', state: 'CA', city: 'Los Angeles', sales: 5 },
  { country: 'US', state: 'CA', city: 'San Francisco', sales: 3 },
  { country: 'US', state: 'NY', city: 'New York', sales: 9 },
  { country: 'FR', state: 'IDF', city: 'Paris', sales: 7 },
];

const EVENTS = [
  'war-data-loaded',
  'war-schema-inferred',
  'war-data-quality-issues',
  'war-load-start',
  'war-load-end',
  'war-data-error',
  'war-changes-applied',
  'war-stream-status',
  'war-state-reconciled',
  'war-layout-rejected',
  'war-worker-status',
  'war-provider-error',
  'war-performance-report',
  'war-cell-drill-through',
  'war-aggregation-complete',
  'war-cell-error',
  'war-values-placement-change',
  'war-show-values-as-change',
  'war-value-field-changed',
  'war-aggregate-registered',
  'war-precision-warning',
  'war-member-expand-change',
  'war-level-expand-change',
  'war-expand-all-change',
  'war-column-resize',
  'war-column-resize-end',
  'war-view-mode-change',
  'war-layout-state-change',
  'war-sort-change',
  'war-sort-error',
  'war-filter-change',
  'war-before-filter-apply',
  'war-filters-cleared',
  'war-filter-token-remove',
  'war-filter-notice',
  'war-member-search',
  'war-loading-state-change',
  'war-request-error',
];

/** One live war-pivot-grid with controls, state and an event log. */
export function pivotGridDemo(
  id: string,
  title: string,
  description: string,
  scenario: PivotScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      ([['label', title], ...(scenario.attributes ?? [])] as Attribute[]).map(
        (a) => [a[0], a],
      ),
    ).values(),
  ];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as PivotGridElement;
        Object.assign(
          element,
          { data: scenario.data ?? pivotSales(), ...pivotLayout },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `records: ${element.result?.recordCount ?? 0}, grand total: ${String(element.getCellValue([], []))}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (_k, v: unknown) => (typeof v === 'function' ? undefined : v),
            );
            log.textContent = [
              `${name} ${(detail ?? '').slice(0, 160)}`,
              ...log.textContent.split('\n').filter(Boolean),
            ]
              .slice(0, 4)
              .join('\n');
            setTimeout(refresh);
          });
        const row = doc.createElement('div');
        for (const [text, run] of Object.entries(scenario.actions ?? {})) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            void Promise.resolve(run(element)).finally(() =>
              setTimeout(refresh),
            );
          });
          row.append(button);
        }
        target.append(element, row, state, log);
        setTimeout(refresh);
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
