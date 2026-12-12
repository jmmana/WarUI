import { html } from 'lit';
import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeEditColumns,
  treeOrgColumns,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeOrgColumns,
  treePathData,
  treeEditColumns,
  html,
];

export const treeSpecsA08: Record<string, TreeSpec> = {
  'TREE-A08-F01': [
    'Parent Row Sum Rollup',
    'Parent Budget cells show the sum of all descendant leaf values. When aggregate is turned off, parent cells show their own raw value or are blank. Collapsing a parent does not change its total.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
      },
      actions: {
        'Toggle aggregate': (el) => {
          el.columns = el.columns[1].aggregate
            ? [{ field: 'name' }, { field: 'salary', type: 'number' }]
            : [
                { field: 'name' },
                { field: 'salary', type: 'number', aggregate: 'sum' },
              ];
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
        'Expand all': (el) => {
          el.expandAll();
        },
        'Edit e1 salary': (el) => {
          el.applyTransaction({
            update: [{ id: 'e1', name: 'Zed', salary: 99 }],
          });
        },
      },
      events: ['war-aggregates-changed'],
      state: (el) =>
        JSON.stringify(
          ['r1', 'o1', 'o2', 'r2'].map((id) => [
            id,
            el.getAggregateValue(id, 'salary'),
          ]),
        ),
    },
  ],
  'TREE-A08-F02': [
    'Built-in Aggregate Functions',
    "Changing a column's dropdown immediately recalculates every parent row for that column. min/max work for both numbers and dates. count shows the number of descendant leaves.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
      },
      actions: {
        Sum: (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', aggregate: 'sum' },
          ];
        },
        Avg: (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', aggregate: 'avg' },
          ];
        },
        Min: (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', aggregate: 'min' },
          ];
        },
        Max: (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', aggregate: 'max' },
          ];
        },
        Count: (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', aggregate: 'count' },
          ];
        },
      },
      events: ['war-aggregates-changed'],
      state: (el) =>
        JSON.stringify(
          ['r1', 'o1', 'o2', 'r2'].map((id) => [
            id,
            el.getAggregateValue(id, 'salary'),
          ]),
        ),
    },
  ],
  'TREE-A08-F03': [
    'Aggregation Scope: Leaves, Direct Children or Weighted',
    'Switching the scope changes the parent averages visibly, and a side panel shows the formula used. Weighted mode computes sum(value*weight)/sum(weight).',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'avg' },
        ],
      },
      actions: {
        'Scope: leaves': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', aggregate: 'avg', aggregateScope: 'leaves' },
          ];
        },
        'Scope: children': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', aggregate: 'avg', aggregateScope: 'children' },
          ];
        },
        'Weight by salary': (el) => {
          el.columns = [
            { field: 'name' },
            {
              field: 'salary',
              aggregate: 'avg',
              aggregateWeightField: 'salary',
            },
          ];
        },
        'Include own value': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', aggregate: 'avg', includeParentOwnValue: true },
          ];
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify(
          ['r1', 'o1', 'o2', 'r2'].map((id) => [
            id,
            el.getAggregateValue(id, 'salary'),
          ]),
        ),
    },
  ],
  'TREE-A08-F04': [
    'Custom Aggregate Functions',
    'After editing and applying the reducer, every parent row recalculates. A reducer that throws shows an error badge in the affected cells and a console error, and the grid keeps working.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'median' },
        ],
      },
      actions: {
        'Register median': (el) => {
          el.registerAggregate('median', (c) => {
            const v = c.values
              .filter((x) => typeof x === 'number')
              .sort((a, b) => a - b);
            return v[Math.floor(v.length / 2)];
          });
        },
        'Register distinct count': (el) => {
          el.registerAggregate('distinct', (c) => new Set(c.values).size);
          el.columns = [
            { field: 'name' },
            { field: 'salary', aggregate: 'distinct' },
          ];
        },
        'Throwing reducer': (el) => {
          el.registerAggregate('boom', () => {
            throw new Error('bad');
          });
          el.columns = [
            { field: 'name' },
            { field: 'salary', aggregate: 'boom' },
          ];
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify(
          ['r1', 'o1', 'o2', 'r2'].map((id) => [
            id,
            el.getAggregateValue(id, 'salary'),
          ]),
        ),
    },
  ],
  'TREE-A08-F05': [
    'Aggregate Formatting and Visual Distinction',
    'Only aggregated cells change format and style. Leaf cells keep the base formatter.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        aggregateLabelMode: 'prefix',
        columns: [
          { field: 'name' },
          {
            field: 'salary',
            type: 'number',
            aggregate: 'sum',
            aggregateCellClass: 'total',
            aggregateFormatter: (v) => '$' + v,
          },
        ],
      },
      actions: {
        'Label: none': (el) => {
          el.aggregateLabelMode = 'none';
        },
        'Label: prefix': (el) => {
          el.aggregateLabelMode = 'prefix';
        },
        'Label: tooltip': (el) => {
          el.aggregateLabelMode = 'tooltip';
        },
      },
      events: [],
      state: (el) => el.aggregateLabelMode,
    },
  ],
  'TREE-A08-F06': [
    'Live Recalculation on Edit, Filter and Move',
    'Totals update immediately. Only the ancestors of the changed rows recompute, as shown by a highlight flash on those rows.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        aggregateOnFiltered: true,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Edit e1': (el) => {
          el.applyTransaction({
            update: [{ id: 'e1', name: 'Zed', salary: 100 }],
          });
        },
        'Move e1 to Office C': (el) => {
          el.moveNodes(['e1'], 'o3', 'inside');
        },
        'Filter Amy': (el) => {
          el.setFilterModel({
            columns: { name: { operator: 'contains', value: 'Amy' } },
          });
        },
        'Clear filter': (el) => {
          el.clearFilters();
        },
        'Toggle aggregateOnFiltered': (el) => {
          el.aggregateOnFiltered = !el.aggregateOnFiltered;
        },
      },
      events: ['war-aggregates-changed', 'war-node-moved'],
      state: (el) =>
        JSON.stringify(
          ['r1', 'o1', 'o2', 'r2'].map((id) => [
            id,
            el.getAggregateValue(id, 'salary'),
          ]),
        ),
    },
  ],
  'TREE-A08-F07': [
    'Grand Total Footer Row',
    'The footer stays fixed while the body scrolls. Its values follow filter state according to aggregateOnFiltered.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        showFooter: true,
        footerLabel: 'Total',
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', footerAggregate: 'sum' },
        ],
      },
      actions: {
        'Toggle footer': (el) => {
          el.showFooter = !el.showFooter;
        },
        'Footer: count': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', footerAggregate: 'count' },
          ];
        },
        'Footer: sum': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', footerAggregate: 'sum' },
          ];
        },
        'Filter Office': (el) => {
          el.aggregateOnFiltered = true;
          el.setFilterModel({
            columns: { name: { operator: 'contains', value: 'Office' } },
          });
        },
        'Clear filter': (el) => {
          el.clearFilters();
        },
      },
      events: [],
      state: (el) => JSON.stringify(el.getFooterValues()),
    },
  ],
  'TREE-A08-F08': [
    'Multiple Summary Rows',
    'Each summary row computes independently. Moving the block to the top places it under the header.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [{ field: 'name' }, { field: 'salary', type: 'number' }],
        summaryRows: [
          { id: 't', label: 'Total', aggregates: { salary: 'sum' } },
          { id: 'a', label: 'Average', aggregates: { salary: 'avg' } },
          { id: 'm', label: 'Max', aggregates: { salary: 'max' } },
        ],
      },
      actions: {
        'Position: top': (el) => {
          el.summaryPosition = 'top';
        },
        'Position: bottom': (el) => {
          el.summaryPosition = 'bottom';
        },
        'Reverse order': (el) => {
          el.summaryRows = [...el.summaryRows].reverse();
        },
        'Remove last': (el) => {
          el.summaryRows = el.summaryRows.slice(0, -1);
        },
      },
      events: [],
      state: (el) => JSON.stringify((el.summaryRows || []).map((r) => r.id)),
    },
  ],
  'TREE-A08-F09': [
    'Pinned Top Rows',
    'A pinned row appears in the top region with an optional path breadcrumb. Its original position shows a placeholder indicator.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        pinnedTopRows: ['e1'],
      },
      actions: {
        'Pin Bob': (el) => {
          el.pinRow('e3', 'top');
        },
        'Unpin Bob': (el) => {
          el.unpinRow('e3');
        },
        'Unpin Zed': (el) => {
          el.unpinRow('e1');
        },
      },
      events: ['war-row-pinned'],
      state: (el) =>
        JSON.stringify({ top: el.pinnedTopRows, bottom: el.pinnedBottomRows }),
    },
  ],
  'TREE-A08-F10': [
    'Pinned Bottom Rows',
    'When included, the footer total changes by the adjustment value.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        showFooter: true,
        pinnedRowsInTotals: true,
        pinnedBottomRows: [{ id: 'adj', name: 'Adjustment', salary: -10 }],
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', footerAggregate: 'sum' },
        ],
      },
      actions: {
        'Toggle include in totals': (el) => {
          el.pinnedRowsInTotals = !el.pinnedRowsInTotals;
        },
        'Pin Dan at bottom': (el) => {
          el.pinRow('e5', 'bottom');
        },
      },
      events: ['war-row-pinned'],
      state: (el) =>
        JSON.stringify([el.getFooterValues(), el.pinnedRowsInTotals]),
    },
  ],
  'TREE-A08-F11': [
    'Hierarchical Path Row Numbering (1.2.3)',
    "Numbers recompute after sorting or filtering when basis is 'visible'. They stay stable when basis is 'source'.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [{ field: 'name' }, { field: 'salary', type: 'number' }],
        rowNumbers: { mode: 'path' },
      },
      actions: {
        'Separator: dash': (el) => {
          el.rowNumbers = { ...el.rowNumbers, separator: '-' };
        },
        'Separator: dot': (el) => {
          el.rowNumbers = { ...el.rowNumbers, separator: '.' };
        },
        'Basis: source': (el) => {
          el.rowNumbers = { ...el.rowNumbers, basis: 'source' };
        },
        'Basis: visible': (el) => {
          el.rowNumbers = { ...el.rowNumbers, basis: 'visible' };
        },
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'asc' }]);
        },
        'Mode: none': (el) => {
          el.rowNumbers = { mode: 'none' };
        },
        'Mode: path': (el) => {
          el.rowNumbers = { ...el.rowNumbers, mode: 'path' };
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify(
          ['o1', 'e1', 'e4', 'o3'].map((id) => [id, el.getRowPath(id)]),
        ),
    },
  ],
  'TREE-A08-F12': [
    'Conditional Cell Styling',
    'Highlighting updates live as the threshold changes, and aggregate cells re-evaluate after recompute.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          {
            field: 'salary',
            type: 'number',
            aggregate: 'sum',
            cellClassRules: { over: (c) => c.value > 40 },
            cellRuleIndicators: {
              over: { icon: '!', label: 'Over threshold' },
            },
          },
        ],
      },
      actions: {
        'Threshold 20': (el) => {
          el.columns = [
            { field: 'name' },
            {
              field: 'salary',
              type: 'number',
              aggregate: 'sum',
              cellClassRules: { over: (c) => c.value > 20 },
              cellRuleIndicators: {
                over: { icon: '!', label: 'Over threshold' },
              },
            },
          ];
        },
        'Threshold 60': (el) => {
          el.columns = [
            { field: 'name' },
            {
              field: 'salary',
              type: 'number',
              aggregate: 'sum',
              cellClassRules: { over: (c) => c.value > 60 },
              cellRuleIndicators: {
                over: { icon: '!', label: 'Over threshold' },
              },
            },
          ];
        },
        'Aggregates only': (el) => {
          el.columns = [
            { field: 'name' },
            {
              field: 'salary',
              type: 'number',
              aggregate: 'sum',
              cellClassRules: { over: (c) => c.isAggregate && c.value > 40 },
              cellRuleIndicators: {
                over: { icon: '!', label: 'Over threshold' },
              },
            },
          ];
        },
      },
      events: [],
      state: (el) =>
        el.shadowRoot.querySelectorAll('.cell.over').length + ' flagged cells',
    },
  ],
  'TREE-A08-F13': [
    'Conditional Row Styling by Level and Data',
    'Row classes apply across the pinned, body and footer regions consistently.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        levelClasses: ['lv-0', 'lv-1', 'lv-2'],
        rowClassRules: { archived: (c) => c.row.id === 'o3' },
        rowDescription: (c) => (c.row.id === 'o3' ? 'Archived' : undefined),
      },
      actions: {
        'Toggle archived rule': (el) => {
          el.rowClassRules = Object.keys(el.rowClassRules || {}).length
            ? {}
            : { archived: (c) => c.row.id === 'o3' };
        },
        'Toggle level shading': (el) => {
          el.levelClasses =
            el.levelClasses && el.levelClasses.length
              ? []
              : ['lv-0', 'lv-1', 'lv-2'];
        },
        'Pin Office C': (el) => {
          el.pinRow('o3', 'top');
        },
      },
      events: [],
      state: (el) =>
        [...el.shadowRoot.querySelectorAll('.row[data-key]')]
          .map((r) => r.dataset.key + ':' + r.className.replace(/\\s+/g, ' '))
          .slice(0, 3)
          .join(' | '),
    },
  ],
  'TREE-A08-F14': [
    'Row Templates per Node Type',
    'Templates swap without losing focus, selection or expansion.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        rowTemplateSelector: (n) => (n.children.length ? 'folder' : 'file'),
        rowTemplate: {
          folder: (c) => html`<b>${c.row.name} (${c.aggregates.salary})</b>`,
          file: (c) => html`<i>${c.row.name}</i>`,
        },
      },
      actions: {
        'Templates off': (el) => {
          el.rowTemplateSelector = undefined;
        },
        'Templates on': (el) => {
          el.rowTemplateSelector = (n) =>
            n.children.length ? 'folder' : 'file';
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify(
          ['o1', 'e1'].map((id) =>
            el.shadowRoot
              .querySelector('.row[data-key="' + id + '"] .label')
              ?.textContent?.trim(),
          ),
        ),
    },
  ],
  'TREE-A08-F15': [
    'Row Detail Panel',
    'The panel opens under the row, and child rows render below the panel. Auto height measures the content.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        detailPanel: {
          template: (row) => html`<p>Details of ${row.name}</p>`,
          height: 'auto',
          enabled: (row) => !row.children,
        },
      },
      actions: {
        'Toggle Zed detail': (el) => {
          el.toggleDetail('e1');
        },
        'Toggle Amy detail': (el) => {
          el.toggleDetail('e2');
        },
        'Single open': (el) => {
          el.detailPanel = { ...el.detailPanel, multiple: false };
        },
        'Collapse Office B': (el) => {
          el.collapseRow('o1');
        },
      },
      events: ['war-detail-toggle'],
      state: (el) =>
        JSON.stringify(['e1', 'e2'].map((id) => [id, el.isDetailOpen(id)])),
    },
  ],
  'TREE-A08-F16': [
    'Master-Detail with Nested Grid and Lazy Load',
    'A loading indicator shows during the load. Errors show a retry option. When cached, reopening does not refetch.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
        detailPanel: {
          cache: true,
          nestedGridOptions: { columns: [{ field: 'name' }] },
          loadData: async (row) => {
            await new Promise((r) => setTimeout(r, 400));
            return [
              { id: row.id + '-1', name: row.name + ' invoice 1' },
              { id: row.id + '-2', name: row.name + ' invoice 2' },
            ];
          },
        },
      },
      actions: {
        'Toggle Zed detail': (el) => {
          el.toggleDetail('e1');
        },
        'Toggle Amy detail': (el) => {
          el.toggleDetail('e2');
        },
        'Failing loader': (el) => {
          el.detailPanel = {
            ...el.detailPanel,
            cache: false,
            loadData: async () => {
              throw new Error('offline');
            },
          };
        },
      },
      events: ['war-detail-toggle'],
      state: (el) =>
        JSON.stringify(['e1', 'e2'].map((id) => [id, el.isDetailOpen(id)])),
    },
  ],
  'TREE-A08-F17': [
    'Column Spanning Cells',
    'Spans shrink when columns are hidden and never cross pinned boundaries.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: [
          { field: 'name', colSpan: (r) => (r.children ? 2 : 1) },
          { field: 'id' },
          { field: 'salary', type: 'number' },
        ],
      },
      actions: {
        'Hide id column': (el) => {
          el.columns = [
            { field: 'name', colSpan: (r) => (r.children ? 2 : 1) },
            { field: 'id', hidden: true },
            { field: 'salary' },
          ];
        },
        'Span 3': (el) => {
          el.columns = [
            { field: 'name', colSpan: (r) => (r.children ? 3 : 1) },
            { field: 'id' },
            { field: 'salary' },
          ];
        },
        'Pin salary right': (el) => {
          el.columns = [
            { field: 'name', colSpan: (r) => (r.children ? 3 : 1) },
            { field: 'id' },
            { field: 'salary', pinned: 'right' },
          ];
        },
      },
      events: [],
      state: (el) =>
        [...el.shadowRoot.querySelectorAll('[aria-colspan]')].length +
        ' spanning cells',
    },
  ],
  'TREE-A08-F18': [
    'Full-Width Group Rows and Row Spanning',
    'Banners show the rollup text. Merged cells unmerge when sorting breaks adjacency.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        fullWidthParentRows: (n) => n.level === 0,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
      },
      actions: {
        'Full-width off': (el) => {
          el.fullWidthParentRows = false;
        },
        'Full-width on': (el) => {
          el.fullWidthParentRows = (n) => n.level === 0;
        },
        'Merge equal salary': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'salary', type: 'number', rowSpanMergeEqual: true },
          ];
        },
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'asc' }]);
        },
      },
      events: [],
      state: (el) =>
        [...el.shadowRoot.querySelectorAll('[aria-rowspan]')].length +
        ' merged cells',
    },
  ],
  'TREE-A08-F19': [
    'Cell and Row Tooltips',
    'A tooltip appears on hover or focus after the delay and dismisses with Escape.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        tooltipShowDelay: 300,
        columns: [
          { field: 'name', tooltip: (r) => 'Name: ' + r.name },
          { field: 'salary', type: 'number', tooltipField: 'id' },
        ],
      },
      actions: {
        'Delay 0': (el) => {
          el.tooltipShowDelay = 0;
        },
        'Delay 800': (el) => {
          el.tooltipShowDelay = 800;
        },
        'Overflow only': (el) => {
          el.tooltipOnOverflowOnly = !el.tooltipOnOverflowOnly;
        },
      },
      events: [],
      state: (el) =>
        el.tooltipShowDelay +
        'ms delay, overflow only: ' +
        !!el.tooltipOnOverflowOnly,
    },
  ],
  'TREE-A08-F20': [
    'Aggregate Breakdown Tooltips',
    'The tooltip lists the function, the count, the number of nulls skipped and the top N children with their values.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        tooltipShowDelay: 0,
        aggregateTooltip: { enabled: true, topN: 3, showFormula: true },
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
      },
      actions: {
        'topN 1': (el) => {
          el.aggregateTooltip = { ...el.aggregateTooltip, topN: 1 };
        },
        'topN 3': (el) => {
          el.aggregateTooltip = { ...el.aggregateTooltip, topN: 3 };
        },
        'Hide formula': (el) => {
          el.aggregateTooltip = { ...el.aggregateTooltip, showFormula: false };
        },
      },
      events: [],
      state: (el) => JSON.stringify(el.getAggregateInfo('o1', 'salary')),
    },
  ],
  'TREE-A08-F21': [
    'Server-Provided Aggregates for Lazy Children',
    "Collapsed parents show server totals. In 'auto' mode, client totals take over after the children load, and any mismatch fires an event and shows a warning marker.",
    {
      data: [
        { id: 'srv', name: 'Server', more: true, aggregates: { salary: 30 } },
      ],
      props: {
        defaultExpandDepth: 3,
        aggregateSource: 'auto',
        aggregateTolerance: 0,
        hasChildrenField: 'more',
        loadChildren: async () => {
          await new Promise((r) => setTimeout(r, 400));
          return [
            { id: 'l1', name: 'Leaf 1', salary: 10 },
            { id: 'l2', name: 'Leaf 2', salary: 20 },
          ];
        },
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', aggregate: 'sum' },
        ],
      },
      actions: {
        'Source: server': (el) => {
          el.aggregateSource = 'server';
        },
        'Source: client': (el) => {
          el.aggregateSource = 'client';
        },
        'Source: auto': (el) => {
          el.aggregateSource = 'auto';
        },
        'Inject mismatch': (el) => {
          el.aggregateTolerance = 0;
          el.data = [
            {
              id: 'srv',
              name: 'Server',
              more: true,
              aggregates: { salary: 99 },
            },
          ];
        },
      },
      events: ['war-aggregate-mismatch'],
      state: (el) => el.aggregateSource,
    },
  ],
};
