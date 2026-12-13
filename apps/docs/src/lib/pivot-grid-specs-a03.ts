import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA03: Record<string, PivotSpec> = {
  'PIVO-A03-F01': [
    'Sum Aggregate on a Single Value Field',
    'Each cell shows the sum of the chosen field for the matching records. When the value field changes, all cells and totals recompute and the aggregationComplete event appears in the event log. Turning totals off hides those rows and columns without changing the inner cell values.',
    { props: { values: [{ field: 'revenue' }] } },
  ],
  'PIVO-A03-F02': [
    'Count and Distinct Count',
    "Row totals for distinct count are lower than or equal to the sum of the quarter cells, which visibly demonstrates non-additivity. Switching case sensitivity changes the counts when the dataset contains 'acme' and 'ACME'.",
    {
      props: {
        values: [
          { field: 'id', aggregate: 'count' },
          { field: 'customerId', aggregate: 'distinctCount' },
        ],
      },
    },
  ],
  'PIVO-A03-F03': [
    'Average, Minimum and Maximum',
    'Subtotal averages differ from the naive mean of child averages whenever groups have unequal sizes. The comparison column highlights this difference. Max on a date field displays a formatted date.',
    {
      props: {
        values: [
          { field: 'revenue', aggregate: 'average' },
          { field: 'revenue', aggregate: 'min' },
          { field: 'orderDate', aggregate: 'max' },
        ],
      },
    },
  ],
  'PIVO-A03-F04': [
    'Statistical Aggregates: Median, Variance and Standard Deviation',
    'Adding the outlier sharply raises stdev while median barely moves. Switching from sample to population lowers the variance slightly for small groups. Groups with only one value show empty for sample variance.',
    {
      props: {
        values: [
          { field: 'revenue', aggregate: 'median' },
          { field: 'revenue', aggregate: 'stdev' },
        ],
        recordKey: 'id',
      },
      actions: {
        'Add outlier': (el) =>
          (el as any).applyChanges({
            add: [
              {
                id: 9001,
                region: 'North',
                category: 'Books',
                revenue: 100000,
                cost: 1,
                units: 1,
                customerId: 'c0',
                orderDate: new Date(Date.UTC(2023, 0, 1)),
              },
            ],
          }),
        'Remove outlier': (el) =>
          (el as any).applyChanges({ remove: [9001] }),
      },
      state: (el) =>
        `grand total median ${String(el.getCellValue([], [], 0))}, stdev ${String(el.getCellValue([], [], 1))}`,
    },
  ],
  'PIVO-A03-F05': [
    'First and Last Aggregates with Deterministic Ordering',
    'With orderBy=Timestamp, shuffling the source leaves the results unchanged. With source order, shuffling changes the results, and a warning badge explains that the result is non-deterministic.',
    {
      props: {
        values: [
          { field: 'revenue', aggregate: 'first', orderBy: 'orderDate' },
          { field: 'revenue', aggregate: 'last', orderBy: 'orderDate' },
        ],
      },
    },
  ],
  'PIVO-A03-F06': [
    'Multiple Value Fields Placed in Columns or Rows',
    'Switching placement re-pivots the header without recalculating values (verified by an unchanged aggregationComplete count). The same source field can appear twice with different aggregates, each with a unique caption.',
    {
      props: {
        values: [
          { field: 'revenue' },
          { field: 'units' },
          { field: 'cost', aggregate: 'average' },
        ],
      },
      actions: {
        'Values in rows': (el) => (el as any).setValuesPlacement('rows'),
        'Values in columns': (el) => (el as any).setValuesPlacement('columns'),
      },
    },
  ],
  'PIVO-A03-F07': [
    'Null, Empty and Invalid Value Handling Rules',
    "Switching to 'zero' lowers the averages and raises the counts. Switching to 'error' marks affected cells with errorCellText and logs a cellError event for each one. Adding 'N/A' to the tokens reclassifies those records.",
    {
      data: pivotSales().map((r, i) =>
        i % 5 === 0 ? { ...r, revenue: 'N/A' } : r,
      ),
      props: {
        nullHandling: { treatAs: 'ignore', nullTokens: ['N/A'] },
        values: [
          { field: 'revenue', aggregate: 'average' },
          { field: 'revenue', aggregate: 'count' },
        ],
      },
    },
  ],
  'PIVO-A03-F08': [
    'Subtotal and Grand Total Aggregation Semantics',
    "In 'rollup' mode with sum, the region subtotal equals the sum of the store averages. In 'none' mode, total cells for this field are blank while other fields keep their totals. Total header captions reflect the active mode.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [
          {
            field: 'revenue',
            aggregate: 'average',
            totalMode: 'rollup',
            rollupAggregate: 'sum',
          },
        ],
      },
    },
  ],
  'PIVO-A03-F09': [
    'Weighted Average',
    'The weighted and plain averages differ noticeably for products with uneven order sizes. Switching to a weight field whose values are all zero shows empty or error according to the setting.',
    {
      props: {
        values: [
          { field: 'revenue', aggregate: 'average' },
          { field: 'revenue', aggregate: 'weightedAvg', weightField: 'units' },
        ],
      },
    },
  ],
  'PIVO-A03-F10': [
    'Custom Aggregate Functions',
    'Selecting an example registers it and applies it immediately. With merge disabled, a dev-mode note explains that totals are recomputed from leaves. aggregateRegistered appears in the log.',
    {
      props: { values: [{ field: 'revenue' }] },
      actions: {
        'Register range': (el) => {
          (el as any).registerAggregate(
            'range',
            {
              init: () => ({ lo: Infinity, hi: -Infinity }),
              add: (s: any, v: any) => (
                typeof v === 'number' &&
                  ((s.lo = Math.min(s.lo, v)), (s.hi = Math.max(s.hi, v))),
                s
              ),
              result: (s: any) => s.hi - s.lo,
              label: 'Range',
            },
            { override: true },
          );
          (el as any).values = [{ field: 'revenue', aggregate: 'range' }];
        },
      },
    },
  ],
  'PIVO-A03-F11': [
    'Calculated Fields with the Safe Expression Language',
    'Applying a valid expression updates the grid. A row-scope field can then be aggregated with any aggregate, while a measure-scope field is computed per cell from the aggregates it references. The AST panel shows the parsed tree.',
    {
      props: {
        calculatedFields: [
          { name: 'Margin', expression: 'revenue - cost', scope: 'row' },
          {
            name: 'Margin %',
            expression: 'Sum(Margin) / Sum(revenue)',
            scope: 'measure',
          },
        ],
        values: [{ field: 'Margin' }, { field: 'Margin %' }],
      },
    },
  ],
  'PIVO-A03-F12': [
    'Expression Functions, Validation and Diagnostics',
    'Each sample produces a diagnostic with a stable code and a highlighted range. A circular reference sample names the cycle (A \u2192 B \u2192 A). Exceeding the limits stops evaluation and produces an error instead of hanging.',
    {
      props: {
        calculatedFields: [
          { name: 'Net', expression: 'IF(ISBLANK(cost), 0, cost) * units' },
        ],
        values: [{ field: 'Net' }],
      },
    },
  ],
  'PIVO-A03-F13': [
    'Calculated Items within a Dimension',
    "The Coastal row shows East+West per quarter and carries a visual 'calculated' marker. With includeInTotals off, the grand total is unchanged; with it on, a warning explains the double-counting risk.",
    {
      props: {
        columns: [],
        calculatedItems: [
          { field: 'region', name: 'Coastal', expression: '[East] + [West]' },
        ],
      },
    },
  ],
  'PIVO-A03-F14': [
    'Show Values As: Percent of Grand, Row or Column Total',
    "In % row mode, each row's cells sum to 100%. In % column mode, each column sums to 100%. Switching mode does not re-aggregate. Tooltips show the raw value alongside the percentage.",
    {
      props: {
        values: [
          { field: 'revenue', showValuesAs: { mode: 'percentOfRowTotal' } },
        ],
      },
      actions: {
        '% of column': (el) =>
          (el as any).setValueField('revenue', {
            showValuesAs: { mode: 'percentOfColumnTotal' },
          }),
        '% of grand': (el) =>
          (el as any).setValueField('revenue', {
            showValuesAs: { mode: 'percentOfGrandTotal' },
          }),
        Raw: (el) =>
          (el as any).setValueField('revenue', {
            showValuesAs: { mode: 'none' },
          }),
      },
    },
  ],
  'PIVO-A03-F15': [
    'Show Values As: Percent of Parent Total',
    'Children of each parent sum to 100%. Selecting baseField=Category makes products show their share of the whole category. Top-level rows show their share of the grand total.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [
          {
            field: 'revenue',
            showValuesAs: { mode: 'percentOfParentRowTotal' },
          },
        ],
      },
    },
  ],
  'PIVO-A03-F16': [
    'Show Values As: Difference From and Percent Difference From',
    'The first month column is empty because it has no previous member. Base item cells show empty or 0 when a specific baseline is chosen. Negative changes get a sign and an optional colour, with a non-colour indicator as well.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [
          {
            field: 'revenue',
            showValuesAs: {
              mode: 'differenceFrom',
              baseField: 'category',
              baseItem: '(previous)',
            },
          },
        ],
      },
    },
  ],
  'PIVO-A03-F17': [
    'Show Values As: Running Total and Percent Running Total',
    'Values increase across the months and restart each year when resetOnParent is on. With percent mode, the last month of each year shows 100%. Reversing the sort reverses the accumulation direction.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [
          {
            field: 'revenue',
            showValuesAs: { mode: 'runningTotal', baseField: 'category' },
          },
        ],
      },
    },
  ],
  'PIVO-A03-F18': [
    'Show Values As: Rank',
    'Ranks restart within each region. Tied stores show 1,1,3 (competition), 1,1,2 (dense) or 1,2,3 (ordinal) according to the setting.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [
          {
            field: 'revenue',
            showValuesAs: {
              mode: 'rankDescending',
              baseField: 'category',
              tieMethod: 'competition',
            },
          },
        ],
      },
    },
  ],
  'PIVO-A03-F19': [
    'Show Values As: Index',
    'Cells above the threshold are emphasized with an icon and a style. The tooltip shows the formula with the actual numbers substituted. Grand total cells show 1.00.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [
          {
            field: 'units',
            showValuesAs: { mode: 'index', highlightThreshold: 1.2 },
          },
        ],
      },
    },
  ],
  'PIVO-A03-F20': [
    'Runtime Value Field Configuration UI',
    'The header menu and the dialog change the field. The JSON panel updates live. With cancel enabled, the change is reverted and the log shows the cancellation. Restricted aggregates do not appear in the dialog.',
    {
      props: {
        allowValueFieldConfig: true,
        values: [{ field: 'revenue' }, { field: 'units' }],
      },
      actions: {
        'Open dialog': (el) => (el as any).openValueFieldDialog('revenue'),
      },
    },
  ],
  'PIVO-A03-F21': [
    'Numeric Precision and Large-Value Safety',
    'Float mode shows drift from the exact total. Compensated mode matches it to display precision. Decimal mode matches it exactly. Values beyond the safe integer range trigger a precisionWarning.',
    {
      props: {
        numericMode: 'decimal',
        decimalScale: 2,
        values: [{ field: 'revenue' }],
      },
    },
  ],
};
