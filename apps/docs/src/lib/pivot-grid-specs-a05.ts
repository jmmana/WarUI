import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA05: Record<string, PivotSpec> = {
  'PIVO-A05-F01': [
    'Sort Row and Column Members by Label',
    "Toggling the direction immediately reorders the chosen field's members, and child members stay grouped beneath their parent. Choosing 'none' restores the source data order. Changing the locale re-collates labels so that accented characters sort according to that locale's rules. The sortChange event payload is shown in a log panel.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Ascending: (el: any) => {
          el.setFieldSort('region', { order: 'asc' });
        },
        Descending: (el: any) => {
          el.setFieldSort('region', { order: 'desc' });
        },
        'Data order': (el: any) => {
          el.setFieldSort('region', { order: 'none' });
        },
      },
      state: (el) => JSON.stringify((el as any).getSortState().fields),
    },
  ],
  'PIVO-A05-F02': [
    'Sort Members by Aggregated Value',
    'The products under each region reorder by their grand-total value for the selected measure. Switching the measure re-sorts immediately. When two values are equal, the chosen tie-breaker decides the order. Regions themselves remain in label order unless their own sort setting is changed.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'By revenue desc': (el: any) => {
          el.setFieldSort('region', {
            mode: 'value',
            measure: 'revenue',
            order: 'desc',
          });
        },
        'By revenue asc': (el: any) => {
          el.setFieldSort('region', {
            mode: 'value',
            measure: 'revenue',
            order: 'asc',
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getSortState().fields),
    },
  ],
  'PIVO-A05-F03': [
    "Sort Rows by a Specific Column's Measure",
    "Clicking a leaf column header sorts the rows by that column's values, cycling through descending, ascending and off. A sort glyph appears on the header that is driving the sort. Collapsing the column's parent automatically falls back to sorting by the parent's subtotal and shows a notice.",
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        headerSortEnabled: true,
      },
      actions: {
        'Sort by Books': (el: any) => {
          el.setFieldSort('region', {
            mode: 'value',
            measure: 'revenue',
            columnPath: ['Books'],
            order: 'desc',
          });
        },
        'Hide Books': (el: any) => {
          el.applyFilter('category', { type: 'members', exclude: ['Books'] });
        },
      },
      state: (el) => JSON.stringify((el as any).getSortState().fields),
    },
  ],
  'PIVO-A05-F04': [
    'Custom Comparator Sorting',
    'Rows follow the custom order. Dragging an item in the order list updates the grid live. Members not listed in customOrder appear at the start or end, in label order. Reversing the direction inverts the custom order.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Longest first': (el: any) => {
          el.setFieldSort('region', {
            comparator: (a: any, b: any) => b.label.length - a.label.length,
          });
        },
        'Custom order': (el: any) => {
          el.setFieldSort('region', {
            mode: 'custom',
            customOrder: ['West', 'East'],
            unlistedMembersPosition: 'last',
          });
        },
        'Throwing comparator': (el: any) => {
          el.setFieldSort('region', {
            comparator: () => {
              throw new Error('demo');
            },
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getSortState().fields),
    },
  ],
  'PIVO-A05-F05': [
    'Per-Level Sort Configuration in Hierarchies',
    'Each level sorts independently according to its own configuration. The summary panel lists the effective sort for every level. Calling setSortState with a full state object applies all levels in a single render.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Sort regions desc': (el: any) => {
          el.setFieldSort('region', { order: 'desc' });
        },
        'Sort categories desc': (el: any) => {
          el.setFieldSort('category', { order: 'desc' });
        },
        'Round trip': (el: any) => {
          el.setSortState(el.getSortState());
        },
      },
      state: (el) => JSON.stringify((el as any).getSortState().fields),
    },
  ],
  'PIVO-A05-F06': [
    'Member Checklist Filter',
    'Opening the filter on Product Line shows every member with a checkbox. Unticking members and confirming hides them and recalculates totals. Select All toggles all members, and its state becomes indeterminate when only some are selected. The filterChange log records the resulting filter object.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: { enabled: true },
      },
      actions: {
        'Include North, South': (el: any) => {
          el.applyFilter('region', {
            type: 'members',
            include: ['North', 'South'],
          });
        },
        'Open checklist': (el: any) => {
          el.openFieldFilter('region');
        },
        Clear: (el: any) => {
          el.clearFilter('region');
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F07': [
    'Searchable Checklist for Large Member Sets',
    "Typing narrows the list after the debounce delay and highlights the matched text. 'Select all search results' either replaces or extends the selection, depending on the add-to-selection setting. Scrolling remains smooth because only visible rows are rendered.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: {
          enabled: true,
          filterPopup: { searchDebounceMs: 150, addToSelection: true },
        },
      },
      actions: {
        'Open id checklist': (el: any) => {
          el.openFieldFilter('id');
        },
      },
    },
  ],
  'PIVO-A05-F08': [
    'Label Filters: Contains, Begins With, Ends With, Equals',
    "Applying 'beginsWith 2025-' keeps only matching campaigns. Clicking the data refresh button adds new campaigns, and those that match appear automatically. Changing the operator updates the result live.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: { enabled: true },
      },
      actions: {
        'Contains o': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'contains',
            value: 'o',
          });
        },
        'Begins with S': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'beginsWith',
            value: 'S',
          });
        },
        Clear: (el: any) => {
          el.clearFilter('region');
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F09': [
    'Label Range Filters (Between, Greater/Less Than)',
    "'between 4000 and 4999' shows only accounts in that range. When numeric collation is off, a code like '40000' would also fall inside the range lexically; turning numeric collation on corrects this. Reversed bounds are swapped automatically, and a notice is shown.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Between W and N (swapped)': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'between',
            value: 'W',
            valueTo: 'N',
          });
        },
        'Not between': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'notBetween',
            value: 'E',
            valueTo: 'N',
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F10': [
    'Value Filters: Comparison and Between on a Measure',
    "Applying 'Revenue > 5000' removes customers whose total revenue is 5,000 or less. Switching evaluateAt to the '2024' column filters customers by their 2024 revenue only. The status bar shows a count of removed members.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Revenue > 600': (el: any) => {
          el.applyFilter('region', {
            type: 'value',
            measure: 'revenue',
            operator: 'greaterThan',
            value: 600,
          });
        },
        Clear: (el: any) => {
          el.clearFilter('region');
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F11': [
    'Top N / Bottom N Filter',
    "The grid shows N products. With 'include all ties', more than N members appear when values are tied at the cutoff. With auto-sort on, the results are sorted by the measure in the matching direction.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Top 2': (el: any) => {
          el.applyFilter('region', {
            type: 'topN',
            measure: 'revenue',
            count: 2,
            autoSort: true,
          });
        },
        'Bottom 2': (el: any) => {
          el.applyFilter('region', {
            type: 'topN',
            measure: 'revenue',
            count: 2,
            direction: 'bottom',
            autoSort: true,
          });
        },
        'Top 2 with ties': (el: any) => {
          el.applyFilter('region', {
            type: 'topN',
            measure: 'revenue',
            count: 2,
            tiePolicy: 'includeTies',
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F12': [
    'Top / Bottom N Percent Filter',
    'Top 10% of 1,000 accounts shows 100 accounts. Changing the rounding at awkward percentages alters the count by one. The minimum count guarantees at least that many members are shown.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Top 50%': (el: any) => {
          el.applyFilter('region', {
            type: 'topPercent',
            measure: 'revenue',
            percent: 50,
          });
        },
        'Invalid 0%': (el: any) => {
          el.applyFilter('region', {
            type: 'topPercent',
            measure: 'revenue',
            percent: 0,
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F13': [
    'Sum-Based Top/Bottom Filter (Cumulative Threshold)',
    "Members are taken in ranked order until the cumulative sum reaches the threshold. With 'include crossing member' on, the member that pushes the total over the threshold is kept; with it off, the result stays at or below the threshold. The helper column shows the running percentage.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        '80% of total': (el: any) => {
          el.applyFilter('region', {
            type: 'topSum',
            measure: 'revenue',
            threshold: 80,
            thresholdKind: 'percentOfTotal',
            includeCrossingMember: true,
          });
        },
        'Without crossing member': (el: any) => {
          el.applyFilter('region', {
            type: 'topSum',
            measure: 'revenue',
            threshold: 80,
            thresholdKind: 'percentOfTotal',
            includeCrossingMember: false,
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F14': [
    'Top N Within Each Parent Group',
    'With perParent, each region lists up to 3 products. With global, only the 3 highest-revenue products overall are kept, and regions without any of them are hidden or shown empty depending on the toggle.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Top 1 per region': (el: any) => {
          el.applyFilter('category', {
            type: 'topN',
            measure: 'revenue',
            count: 1,
            scope: 'perParent',
          });
        },
        'Top 1 global': (el: any) => {
          el.applyFilter('category', {
            type: 'topN',
            measure: 'revenue',
            count: 1,
            scope: 'global',
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F15': [
    'Date-Range Filters (Absolute and Relative)',
    "Changing the reference date shifts the window. Selecting a fiscal year start of April changes the meaning of 'this year'. Absolute ranges include both endpoint dates entirely, from 00:00 on the start date to 23:59:59.999 on the end date, in the configured time zone.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        '2024 range': (el: any) => {
          el.applyFilter('orderDate', {
            type: 'date',
            operator: 'between',
            from: '2024-01-01',
            to: '2024-12-31',
            timeZone: 'UTC',
          });
        },
        'Last 6 months': (el: any) => {
          el.applyFilter('orderDate', {
            type: 'date',
            timeZone: 'UTC',
            referenceDate: '2024-12-15',
            relative: { unit: 'month', direction: 'last', count: 6 },
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F16': [
    'Report Filters and Slicers',
    "Selecting a Year tile filters the whole grid. With 'dimmed' selected, Country tiles that have no data for the chosen year appear disabled-looking but remain selectable. Ctrl/Cmd+click adds to the selection when multi-select is on. The slicer can also render in an external container elsewhere on the page.",
    {
      props: {
        rows: ['category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        reportFilters: [
          { field: 'region', display: 'slicer', multiSelect: true },
          { field: 'customerId', display: 'dropdown' },
        ],
      },
      actions: {
        'Select North': (el: any) => {
          el.setReportFilter('region', ['North']);
        },
        Clear: (el: any) => {
          el.clearFilter('region');
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F17': [
    'Filter Indicators and Active-Filter Summary',
    "Each filtered field shows the indicator icon. Hovering or focusing it shows a description such as 'Top 10 by Revenue'. Clicking \u00d7 on a summary token removes that filter. Switching the language localizes the descriptions.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        filterIndicator: { enabled: true },
        filterSummaryBar: { enabled: true },
      },
      actions: {
        'Filter region': (el: any) => {
          el.applyFilter('region', { type: 'members', include: ['North'] });
        },
        'Top 2 categories': (el: any) => {
          el.applyFilter('category', {
            type: 'topN',
            measure: 'revenue',
            count: 2,
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F18': [
    'Clear-All and Per-Field Clear Actions',
    'Clear All removes the eligible filters in a single render and shows an Undo snackbar. Locked filters stay in place when respected. Undo restores the exact prior state.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        filterSummaryBar: { enabled: true },
      },
      actions: {
        'Apply two filters': (el: any) => {
          el.applyFilter('region', { type: 'members', include: ['North'] });
          el.applyFilter('category', { type: 'members', exclude: ['Toys'] });
        },
        'Clear all': (el: any) => {
          el.clearAllFilters();
        },
        Undo: (el: any) => {
          el.undoLastFilterAction();
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F19': [
    'Combined Filters, Evaluation Order and Totals Mode',
    "Top 5 is computed after the label and slicer filters have been applied. Switching the totals mode to 'all' makes the grand totals include the hidden customers, and an indicator marks them. The explain panel lists the steps and the member count remaining after each step.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        allowMultipleFiltersPerField: true,
      },
      actions: {
        'Label and value': (el: any) => {
          el.applyFilter('region', [
            { type: 'label', operator: 'contains', value: 'o' },
            {
              type: 'value',
              measure: 'revenue',
              operator: 'greaterThan',
              value: 100,
            },
          ]);
        },
        'Totals: all': (el: any) => {
          el.totalsMode = 'all';
        },
        'Totals: visible': (el: any) => {
          el.totalsMode = 'visible';
        },
      },
      state: (el) =>
        JSON.stringify(
          (el as any).explainFilters().steps.map((s: any) => s.stage),
        ),
    },
  ],
  'PIVO-A05-F20': [
    'Programmatic Filter/Sort State, Events and Persistence',
    'Every UI change updates the JSON editor. Applying edited JSON updates the grid. Reloading the page restores the state when persistence is on. Attempts to filter Region are cancelled, and a reason is logged.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Filter and sort': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'contains',
            value: 'o',
          });
          el.setFieldSort('region', { order: 'desc' });
        },
        'Round trip': (el: any) => {
          el.setFilterState(el.getFilterState());
          el.setSortState(el.getSortState());
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
  'PIVO-A05-F21': [
    'Server-Side Filter and Sort Delegation',
    'Changing a filter sends one debounced query that includes the full filter and sort state. Earlier in-flight requests are aborted. Checklist search calls fetchMembers with paging. Disabling the topSum capability hides that option, or evaluates it client-side if the fallback is enabled. A simulated error shows a retry banner while keeping the previous data visible.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Filter (client path)': (el: any) => {
          el.applyFilter('region', {
            type: 'label',
            operator: 'contains',
            value: 'o',
          });
        },
      },
      state: (el) => JSON.stringify((el as any).getFilterState().filters),
    },
  ],
};
