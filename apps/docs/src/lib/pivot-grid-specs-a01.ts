import { pivotGeo, pivotRawStrings, pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

const sum = (field: string) => [{ field, aggregate: 'sum' }];

export const pivotSpecsA01: Record<string, PivotSpec> = {
  'PIVO-A01-F01': [
    'Bind a Static Array of Records',
    'Changing the dataset size rebinds the grid and recomputes all cells. Swapping axes transposes the layout without reloading data, and grand totals equal the sum of the underlying records. The source array is unchanged after every interaction.',
    {
      actions: {
        '500 rows': (el) => el.setData(pivotSales(500)),
        '50 rows': (el) => el.setData(pivotSales(50)),
        'Swap axes': (el) => {
          const { rows, columns } = el;
          el.rows = columns;
          el.columns = rows;
        },
        'Value: units': (el) => {
          el.values = sum('units');
        },
      },
    },
  ],
  'PIVO-A01-F02': [
    'Automatic Field Type Inference',
    'With inference on, date fields are recognised and amount strings sum numerically. Turning inference off treats every field as a string so value aggregation falls back to count. The inferred schema lists type, source and match ratio per field.',
    {
      data: pivotRawStrings,
      props: {
        rows: ['paid'],
        columns: [],
        values: [{ field: 'amount' }],
      },
      actions: {
        'Inference off': (el) => {
          el.inferTypes = false;
        },
        'Inference on': (el) => {
          el.inferTypes = true;
        },
        'Override amount as string': (el) => {
          el.fields = [{ name: 'amount', dataType: 'string' }];
        },
      },
      state: (el) => JSON.stringify(el.getInferredSchema()),
    },
  ],
  'PIVO-A01-F03': [
    'Explicit Field Schema and Calculated Fields',
    'Calculated fields behave exactly like source fields. Hidden fields stay out of field lists. Restricting a field to an area rejects other placements and emits a layout-rejected event with the reason.',
    {
      props: {
        fields: [
          { name: 'id', visible: false },
          {
            name: 'margin',
            caption: 'Margin',
            calculate: (r: Record<string, number>) =>
              (r['revenue'] ?? 0) - (r['cost'] ?? 0),
            dependsOn: ['revenue', 'cost'],
          },
          {
            name: 'band',
            calculate: (r: Record<string, number>) =>
              (r['revenue'] ?? 0) < 50 ? 'low' : 'high',
            dependsOn: ['revenue'],
          },
          { name: 'cost', allowedAreas: ['values'] },
        ],
        rows: ['band'],
        columns: [],
        values: [{ field: 'margin' }],
      },
      actions: {
        'Place cost on rows': (el) => {
          el.rows = ['cost'];
        },
      },
    },
  ],
  'PIVO-A01-F04': [
    'Built-in Aggregation Functions',
    'Switching an aggregate recomputes the column. Totals of non-additive aggregates such as average and distinctCount are computed from the base records, not from subtotals.',
    {
      props: {
        values: [
          { field: 'revenue', aggregate: 'sum' },
          { field: 'revenue', aggregate: 'average' },
          { field: 'customerId', aggregate: 'distinctCount' },
        ],
        columns: [],
      },
      actions: {
        Median: (el) => {
          el.values = [{ field: 'revenue', aggregate: 'median' }];
        },
        'Min and max': (el) => {
          el.values = [
            { field: 'revenue', aggregate: 'min' },
            { field: 'revenue', aggregate: 'max' },
          ];
        },
        'Std deviation': (el) => {
          el.values = [{ field: 'revenue', aggregate: 'stdev' }];
        },
      },
    },
  ],
  'PIVO-A01-F05': [
    'Date-Part Hierarchies (Year, Quarter, Month, Week, Day)',
    'Selecting levels rebuilds the hierarchy. Changing the fiscal start relabels quarters and moves records into the correct fiscal year. Switching the time zone moves boundary records. Expanding a year reveals its quarters with subtotals.',
    {
      props: {
        fields: [
          {
            name: 'orderDate',
            dateHierarchy: { levels: ['year', 'quarter', 'month'] },
          },
        ],
        columns: ['orderDate'],
        defaultExpandDepth: 1,
      },
      actions: {
        'Expand 2023': (el) => el.expandMember(['2023']),
        'Collapse 2023': (el) => el.collapseMember(['2023']),
        'Expand all': (el) => el.expandAll(),
        'Fiscal year from April': (el) => {
          el.fields = [
            {
              name: 'orderDate',
              dateHierarchy: {
                levels: ['year', 'quarter'],
                fiscalYearStartMonth: 4,
              },
            },
          ];
        },
        'Time zone Tokyo': (el) => {
          el.fields = [
            {
              name: 'orderDate',
              dateHierarchy: {
                levels: ['year', 'quarter'],
                timeZone: 'Asia/Tokyo',
              },
            },
          ];
        },
      },
    },
  ],
  'PIVO-A01-F06': [
    'Custom Dimension Hierarchies',
    'A level-based hierarchy rolls subtotals up from its children; a parent-child hierarchy detects cycles and applies the orphan policy. getHierarchyMembers returns the direct children of a path in order.',
    {
      data: pivotGeo,
      props: {
        hierarchies: [{ name: 'Geo', levels: ['country', 'state', 'city'] }],
        rows: ['Geo'],
        columns: [],
        values: sum('sales'),
        defaultExpandDepth: 1,
      },
      actions: {
        'Expand US': (el) => el.expandMember(['US']),
        'Expand all': (el) => el.expandAll(),
      },
      state: (el) => JSON.stringify(el.getHierarchyMembers('Geo', ['US'])),
    },
  ],
  'PIVO-A01-F07': [
    'Missing Values, Blank Members and Data Quality Report',
    'Blank members sort where blankMember.position says, whatever the sort direction. Hidden blanks still count in grand totals unless the policy excludes the record. The data quality report counts nulls, invalid and coerced values per field.',
    {
      data: [
        { group: 'a', amount: 1 },
        { group: null, amount: 2 },
        { group: 'b', amount: '4' },
        { group: 'b', amount: 'oops' },
      ],
      props: {
        rows: ['group'],
        columns: [],
        values: [{ field: 'amount' }],
        fields: [{ name: 'amount', dataType: 'number' }],
        blankMember: { caption: 'Unassigned', position: 'first' },
      },
      actions: {
        'Hide blank': (el) => {
          el.blankMember = { hidden: true };
        },
        'Exclude blank records': (el) => {
          el.blankMember = { policy: 'exclude' };
        },
      },
      state: (el) => JSON.stringify(el.getDataQualityReport()),
    },
  ],
  'PIVO-A01-F08': [
    'Engine-Level Member Sort Keys and Custom Orders',
    'Members follow the configured order identically in the headless engine and the grid. Unlisted members of a custom order are appended in caption order. Caption sorting uses Intl.Collator with the configured locale.',
    {
      data: pivotSales(24),
      props: {
        fields: [
          { name: 'region', sortBy: 'custom', customOrder: ['West', 'East'] },
        ],
      },
      actions: {
        Descending: (el) => {
          el.fields = [{ name: 'region', sortOrder: 'desc' }];
        },
        'By caption': (el) => {
          el.fields = [{ name: 'region', sortBy: 'caption' }];
        },
      },
    },
  ],
  'PIVO-A01-F09': [
    'Async Loader with Loading, Error and Cancellation States',
    'Only the latest load applies. Cancelling fires load-end with reason aborted and no data-error. A rejected load keeps the previous data. aria-busy reflects the loading state and reload reuses the last parameters.',
    {
      props: {
        data: undefined,
        dataSource: {
          params: { size: 30 },
          load: (signal: AbortSignal, params: unknown) =>
            new Promise((resolve, reject) => {
              const t = setTimeout(
                () => resolve(pivotSales((params as { size: number }).size)),
                400,
              );
              signal.addEventListener('abort', () => {
                clearTimeout(t);
                reject(new DOMException('aborted', 'AbortError'));
              });
            }),
        },
      },
      actions: {
        Reload: (el) => void el.reload(),
        Cancel: (el) => el.cancelLoad(),
      },
    },
  ],
  'PIVO-A01-F10': [
    'Rebinding and Layout Preservation on Data Replacement',
    'Expansion paths that still exist are restored exactly, filters on fields that vanished are removed, and state-reconciled lists what was dropped.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        preserveState: { expansion: true, filters: true },
        filters: { region: { include: ['North', 'South'] } },
      },
      actions: {
        'Collapse North': (el) => el.collapseMember(['North']),
        'Replace data (no South)': (el) =>
          el.setData(pivotSales(40).filter((r) => r['region'] !== 'South')),
        'Replace data (all)': (el) => el.setData(pivotSales(48)),
      },
    },
  ],
  'PIVO-A01-F11': [
    'Custom Aggregator Contract',
    'A custom aggregator registered with init, add and result works like a built-in one. Capability flags are validated at registration and inconsistent definitions are rejected with descriptive errors.',
    {
      props: {
        values: [{ field: 'units', aggregate: 'product' }],
        columns: [],
      },
      actions: {
        'Register product': (el) => {
          (
            el as unknown as {
              registerAggregator(n: string, d: unknown): void;
            }
          ).registerAggregator('product', {
            init: () => ({ p: 1 }),
            add: (s: { p: number }, v: unknown) => (
              typeof v === 'number' && (s.p *= v),
              s
            ),
            result: (s: { p: number }) => s.p,
          });
          el.values = [{ field: 'units', aggregate: 'product' }];
        },
      },
    },
  ],
  'PIVO-A01-F12': [
    'Incremental Recalculation on Data Change',
    'Change sets update only the affected cells and give the same result as a full recalculation. An update to a dimension value moves the record between members. Unknown keys are reported and nothing is applied.',
    {
      props: { recordKey: 'id' },
      actions: {
        'Add record': (el) => {
          el.applyChanges({
            add: [
              {
                ...pivotSales(1)[0],
                id: 1000 + (Date.now() % 1000),
                region: 'Mars',
                revenue: 77,
              },
            ],
          });
        },
        'Move record 1 to West': (el) => {
          el.applyChanges({
            update: [{ ...pivotSales(1)[0], region: 'West' }],
          });
        },
        'Remove record 2': (el) => {
          el.applyChanges({ remove: [2] });
        },
        'Unknown key': (el) => {
          el.applyChanges({ remove: [987654] });
        },
      },
    },
  ],
  'PIVO-A01-F13': [
    'Streaming Updates with Batching and Throttling',
    'Messages are buffered and flushed no faster than the flush interval. With coalesce-by-key the final state equals applying every message in order. Status reports buffered, dropped and lag.',
    (() => {
      let push: (m: unknown) => void = () => undefined;
      return {
        props: {
          recordKey: 'id',
          dataSource: {
            data: pivotSales(24),
            stream: {
              flushInterval: 250,
              subscribe: (h: (m: unknown) => void) => (
                (push = h),
                () => undefined
              ),
            },
          },
        },
        actions: {
          'Push 20 updates': (el) => {
            for (let i = 0; i < 20; i += 1)
              push({
                type: 'upsert',
                record: {
                  ...pivotSales(1)[0],
                  id: 1 + (i % 5),
                  revenue: 100 + i,
                },
              });
            void el;
          },
          Pause: (el) => el.pauseStream(),
          Resume: (el) => el.resumeStream(),
        },
      } satisfies PivotSpec[2];
    })(),
  ],
  'PIVO-A01-F14': [
    'Headless Pivot Engine',
    'The engine module imports no DOM API and runs under Node.js. For the same configuration its results equal the grid getCellValue results. The result schema is versioned.',
  ],
  'PIVO-A01-F15': [
    'Drill-Through to Source Records',
    'getCellRecords returns the records behind a cell: re-aggregating them equals the cell value, total cells include every child member, active filters apply and paging is stable.',
    {
      actions: {
        'Drill North / Books': (el) => {
          el.getCellRecords(['North'], ['Books'], { take: 5 });
        },
        'Drill grand total': (el) => {
          el.getCellRecords([], [], { take: 10 });
        },
      },
    },
  ],
  'PIVO-A01-F16': [
    'Web Worker Offloading',
    'Worker mode results equal main thread results. When a worker cannot be created the engine falls back and emits worker-status with reason unavailable.',
    {
      props: {
        worker: {
          enabled: true,
          factory: () => {
            throw new Error('Workers are not available in this demo');
          },
        },
      },
    },
  ],
  'PIVO-A01-F17': [
    'Data Provider Adapter Contract',
    'The grid only calls the provider methods the provider declares as capabilities. Payloads are validated against the published schema and incompatible contract versions produce a clear error. runProviderConformance checks any adapter.',
    {
      props: {
        data: undefined,
        dataSource: {
          provider: {
            getCapabilities: () => ({
              contractVersion: 1,
              members: true,
              cells: true,
            }),
            getMembers: (r: { parentPath: string[] }) =>
              Promise.resolve({
                members: r.parentPath.length
                  ? []
                  : [
                      { key: 'north', label: 'North' },
                      { key: 'south', label: 'South' },
                    ],
              }),
            getCells: (r: { rows: string[][]; columns: string[][] }) =>
              Promise.resolve({
                cells: r.rows.flatMap((row) =>
                  r.columns.map((column) => ({
                    row,
                    column,
                    values: [row.length * 10 + column.length],
                  })),
                ),
              }),
          },
        },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
    },
  ],
  'PIVO-A01-F18': [
    'Server-Side Aggregation Provider (Reference REST Adapter)',
    'createRestProvider requests only visible members and cells, deduplicates identical in-flight requests, invalidates its cache on reload and lets mapRequest and mapResponse adapt the protocol.',
    {
      props: {
        data: undefined,
        dataSource: {
          provider: {
            getCapabilities: () => ({
              contractVersion: 1,
              members: true,
              cells: true,
            }),
            getMembers: () =>
              Promise.resolve({ members: [{ key: 'EMEA' }, { key: 'APAC' }] }),
            getCells: (r: { rows: string[][]; columns: string[][] }) =>
              Promise.resolve({
                cells: r.rows.flatMap((row) =>
                  r.columns.map((column) => ({ row, column, values: [42] })),
                ),
              }),
          },
        },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: { Reload: (el) => void el.reload() },
    },
  ],
  'PIVO-A01-F19': [
    'OLAP-Style Cube Provider with Lazy Member Loading',
    'The field list matches the cube metadata exactly, member requests are scoped to one level and parent path, server measure formats apply unless overridden, and switching cubes resets the layout and reports state-reconciled.',
    {
      props: {
        data: undefined,
        dataSource: {
          cube: 'Sales',
          provider: {
            getCapabilities: () => ({
              contractVersion: 1,
              members: true,
              cells: true,
              cube: true,
            }),
            getCubes: () => Promise.resolve(['Sales']),
            getCubeMetadata: () =>
              Promise.resolve({
                dimensions: [{ name: 'Time', levels: [{ name: 'Year' }] }],
                measures: [{ name: 'Amount' }],
              }),
            getMembers: () => Promise.resolve({ members: [{ key: '2024' }] }),
            getCells: (r: { rows: string[][]; columns: string[][] }) =>
              Promise.resolve({
                cells: r.rows.flatMap((row) =>
                  r.columns.map((column) => ({ row, column, values: [1000] })),
                ),
              }),
          },
        },
        rows: ['Time.Year'],
        columns: [],
        values: [{ field: 'Amount' }],
      },
    },
  ],
  'PIVO-A01-F20': [
    'Engine Performance Instrumentation and Benchmarks',
    'With instrumentation on, the report lists per-stage durations, record counts and cache hits and misses, and makes no network request. With it off no timing is collected. benchmarkPivot reports the median and p95.',
    {
      props: { instrumentation: { enabled: true } },
      actions: {
        'Show report': (el) => {
          el.dispatchEvent(
            new CustomEvent('war-performance-report', {
              detail: el.getPerformanceReport(),
            }),
          );
        },
      },
    },
  ],
};
