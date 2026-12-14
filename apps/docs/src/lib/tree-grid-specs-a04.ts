import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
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
];

export const treeSpecsA04: Record<string, TreeSpec> = {
  'TREE-A04-F01': [
    'Single-column sort within sibling levels',
    'Clicking the Salary header sorts every sibling group ascending by Salary, and a sort indicator appears in the header. Every child row stays directly under its original parent. Collapsed branches are also sorted, so they show sorted order when expanded.',
    {
      data: treeOrg,
      props: { sortable: true, defaultExpandDepth: 2, columns: treeOrgColumns },
      actions: {
        'Toggle sortable': (el) => {
          el.sortable = !el.sortable;
        },
        'Expand all': (el) => {
          el.expandAll();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      state: (el) => JSON.stringify(el.getSortModel()),
    },
  ],
  'TREE-A04-F02': [
    'Three-state sort cycle',
    "Each header activation moves to the next state in the selected cycle. In the 'none' state, rows return to their exact original index order at every level. With the two-state preset, the 'none' state is never reached through header clicks.",
    {
      data: treeOrg,
      props: {
        sortable: true,
        sortCycle: 'asc,desc,none',
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'asc, desc, none': (el) => {
          el.sortCycle = 'asc,desc,none';
        },
        'desc, asc, none': (el) => {
          el.sortCycle = 'desc,asc,none';
        },
        'asc, desc': (el) => {
          el.sortCycle = 'asc,desc';
        },
        'Clear sort': (el) => {
          el.clearSort();
        },
      },
      state: (el) => JSON.stringify(el.getSortModel()),
    },
  ],
  'TREE-A04-F03': [
    'Multi-column sort with priority',
    'Shift-click adds a column to the sort as the next priority, and badges show 1, 2, 3. A plain click replaces the whole sort with a single column. Adding a column beyond maxSortColumns drops the lowest-priority key. The JSON viewer updates live.',
    {
      data: treeOrg,
      props: {
        sortable: true,
        multiSort: true,
        maxSortColumns: 3,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Toggle multiSort': (el) => {
          el.multiSort = !el.multiSort;
        },
        'Key: shift': (el) => {
          el.multiSortKey = 'shift';
        },
        'Key: ctrl': (el) => {
          el.multiSortKey = 'ctrl';
        },
        'Key: always': (el) => {
          el.multiSortKey = 'always';
        },
      },
      state: (el) => JSON.stringify(el.getSortModel()),
    },
  ],
  'TREE-A04-F04': [
    'Custom comparators',
    "With the natural comparator, numeric runs inside names are ordered by number. With 'folders first' on, folder nodes come before files in both directions while still being sorted among themselves. Null sizes appear according to the chosen placement in both directions.",
    {
      props: {
        sortable: true,
        sortNulls: 'last',
        defaultExpandDepth: 2,
        columns: [
          {
            field: 'name',
            comparator: (a, b) =>
              String(a).localeCompare(String(b), undefined, { numeric: true }),
          },
          { field: 'salary', type: 'number' },
        ],
      },
      data: [
        { id: 'f10', name: 'file10', salary: 3, kind: 'file' },
        { id: 'f2', name: 'file2', salary: null, kind: 'file' },
        { id: 'd', name: 'docs', salary: 1, kind: 'folder' },
        { id: 'f1', name: 'file1', salary: 2, kind: 'file' },
      ],
      actions: {
        'Folders first': (el) => {
          el.sortGroup = (n) =>
            (n.row as { kind: string }).kind === 'folder' ? 0 : 1;
        },
        'Nulls first': (el) => {
          el.sortNulls = 'first';
        },
        'Nulls last': (el) => {
          el.sortNulls = 'last';
        },
      },
      state: (el) => JSON.stringify(el.getSortModel()),
    },
  ],
  'TREE-A04-F05': [
    'Programmatic sort API and sort events',
    "Applying valid JSON sorts the grid immediately and logs sortChanged with source 'api'. In controlled mode, header clicks emit an event but do not change the order until the host sets the model. When the veto toggle is on, clicks on Price are cancelled and logged.",
    {
      data: treeOrg,
      props: { sortable: true, defaultExpandDepth: 2, columns: treeOrgColumns },
      actions: {
        'Apply salary desc': (el) => {
          el.setSortModel([{ colId: 'salary', sort: 'desc' }]);
        },
        'Toggle controlledSort': (el) => {
          el.controlledSort = !el.controlledSort;
        },
        Clear: (el) => {
          el.clearSort();
        },
      },
      events: ['war-sort-changing', 'war-sort-changed'],
      state: (el) => JSON.stringify(el.getSortModel()),
    },
  ],
  'TREE-A04-F06': [
    'Filter row',
    'Typing in a filter cell hides non-matching rows after the debounce delay, while ancestors of matching rows stay visible (the default mode). Each filter cell has a clear (\u00d7) button. Turning off filterable on a column removes its input.',
    {
      data: treeOrg,
      props: {
        filterRow: true,
        filterDebounceMs: 200,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Clear all filters': (el) => {
          el.clearFilters();
        },
      },
      events: ['war-filter-changed'],
      state: (el) => JSON.stringify(el.getFilterModel()),
    },
  ],
  'TREE-A04-F07': [
    'Typed filter operators',
    "Changing the operator re-evaluates the filter immediately. 'Between' shows two inputs. Date inputs parse according to the selected locale. Invalid input is marked with an error and skipped, and does not hide every row.",
    {
      data: treeOrg,
      props: {
        filterRow: true,
        filterDebounceMs: 100,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Between 5 and 20': (el) => {
          el.setFilterModel({
            columns: { salary: { operator: 'between', value: 5, valueTo: 20 } },
          });
        },
        'Equals 5 OR 20': (el) => {
          el.setFilterModel({
            columns: {
              salary: {
                conditions: [
                  { operator: 'equals', value: 5 },
                  { operator: 'equals', value: 20 },
                ],
                join: 'OR',
              },
            },
          });
        },
        'Blank names': (el) => {
          el.setFilterModel({ columns: { name: { operator: 'blank' } } });
        },
      },
      state: (el) => JSON.stringify(el.getFilterModel()),
    },
  ],
  'TREE-A04-F08': [
    'Column menu filtering',
    'The menu panel opens anchored to the header. In apply-button mode, changes take effect only when Apply is clicked. The filter icon appears in the header when a filter is active. If the filter row is enabled, it reflects the same filter state as the menu.',
    {
      data: treeOrg,
      props: {
        columnMenu: true,
        filterApplyMode: 'apply',
        showFilterIndicator: true,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Toggle filter row': (el) => {
          el.filterRow = !el.filterRow;
        },
        'Instant mode': (el) => {
          el.filterApplyMode = 'instant';
        },
        'Apply-button mode': (el) => {
          el.filterApplyMode = 'apply';
        },
      },
      state: (el) => JSON.stringify(el.getFilterModel()),
    },
  ],
  'TREE-A04-F09': [
    'Filter mode: keep ancestors of matches',
    'Matching rows render normally and ancestors that do not match render as context rows. Siblings of a match that do not match are hidden. A parent that matches on its own appears with its descendants hidden unless those descendants also match.',
    {
      data: treeOrg,
      props: {
        filterMode: 'ancestors',
        defaultExpandDepth: 2,
        filterModel: {
          version: 1,
          columns: {
            name: { conditions: [{ operator: 'contains', value: 'an' }] },
          },
        },
        columns: treeOrgColumns,
      },
      actions: {
        'Clear filters': (el) => {
          el.clearFilters();
        },
      },
      state: (el) =>
        Object.entries(el.query.view()?.state ?? [])
          .map(([k, v]) => k + ':' + v)
          .join(' '),
    },
  ],
  'TREE-A04-F10': [
    'Filter mode: include descendants of matches',
    "In descendants mode, the matched node's entire subtree is shown, with descendants in the 'inherited' state. Switching to ancestors mode hides the descendants that do not match themselves.",
    {
      data: treeOrg,
      props: {
        filterMode: 'descendants',
        defaultExpandDepth: 2,
        filterModel: {
          version: 1,
          columns: {
            name: { conditions: [{ operator: 'equals', value: 'Office B' }] },
          },
        },
        columns: treeOrgColumns,
      },
      actions: {
        'Mode: ancestors': (el) => {
          el.filterMode = 'ancestors';
        },
        'Mode: descendants': (el) => {
          el.filterMode = 'descendants';
        },
      },
      state: (el) => String(el.getMatchCount().inherited) + ' inherited rows',
    },
  ],
  'TREE-A04-F11': [
    'Filter mode: leaf-only matching',
    'In leaves mode, group rows never match on their own aggregate values. Groups that end up with no visible leaves are hidden when pruneEmptyParents is on, or shown as empty context rows when it is off. Comparing with ancestors mode shows the difference.',
    {
      data: treeOrg,
      props: {
        filterMode: 'leaves',
        defaultExpandDepth: 2,
        filterModel: {
          version: 1,
          columns: { salary: { conditions: [{ operator: 'lte', value: 5 }] } },
        },
        columns: treeOrgColumns,
      },
      actions: {
        'Prune empty parents': (el) => {
          el.pruneEmptyParents = true;
        },
        'Keep empty parents': (el) => {
          el.pruneEmptyParents = false;
        },
        'Mode: ancestors': (el) => {
          el.filterMode = 'ancestors';
        },
        'Mode: leaves': (el) => {
          el.filterMode = 'leaves';
        },
      },
    },
  ],
  'TREE-A04-F12': [
    'Expansion behaviour during filtering',
    'With expand-to-matches, the ancestors of every match expand. Expansion changes the user makes while a filter is active persist during the filter. Clearing the filter restores the snapshot from before filtering when restore is on.',
    {
      data: treeOrg,
      props: {
        restoreExpansionOnClear: true,
        filterExpandMode: 'expand-to-matches',
        columns: treeOrgColumns,
      },
      actions: {
        'Filter for Eve': (el) => {
          el.setFilterModel({
            columns: { name: { operator: 'equals', value: 'Eve' } },
          });
        },
        'Clear filter': (el) => {
          el.clearFilters();
        },
        'Mode: keep-current': (el) => {
          el.filterExpandMode = 'keep-current';
        },
        'Mode: expand-to-matches': (el) => {
          el.filterExpandMode = 'expand-to-matches';
        },
      },
      events: ['war-expansion-state-change'],
    },
  ],
  'TREE-A04-F13': [
    'Quick search with match highlighting',
    "Matching substrings are wrapped in highlight marks in every matching cell. In filter mode, non-matching rows are hidden using the current filterMode. In highlight-only mode, all rows remain and matches are only marked. With diacritic sensitivity off, 'malmo' matches 'Malm\u00f6'.",
    {
      data: treeOrg,
      props: {
        quickSearch: 'of',
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Filter behaviour': (el) => {
          el.quickSearchBehavior = 'filter';
        },
        'Highlight only': (el) => {
          el.quickSearchBehavior = 'highlight-only';
        },
        'Toggle caseSensitive': (el) => {
          el.caseSensitive = !el.caseSensitive;
        },
        'Toggle diacriticSensitive': (el) => {
          el.diacriticSensitive = !el.diacriticSensitive;
        },
      },
    },
  ],
  'TREE-A04-F14': [
    'Search match navigation',
    "Each step makes the next match active with a stronger highlight, expands its ancestors if 'expand to reveal' is on, and scrolls it into view. At the end, it either wraps to the first match or stops, depending on wrapSearch.",
    {
      data: treeOrg,
      props: {
        quickSearch: 'Office',
        quickSearchBehavior: 'highlight-only',
        searchBox: true,
        columns: treeOrgColumns,
      },
      actions: {
        Next: (el) => {
          el.searchNext();
        },
        Previous: (el) => {
          el.searchPrevious();
        },
        'Toggle wrapSearch': (el) => {
          el.wrapSearch = !el.wrapSearch;
        },
      },
      events: ['war-active-match-changed'],
      state: (el) => el.activeMatch.index + 1 + ' / ' + el.activeMatch.total,
    },
  ],
  'TREE-A04-F15': [
    'Custom filter API',
    'The custom predicate hides rows outside the radius. Toggling the external checkbox and calling refreshFilters applies the external predicate. Both appear correctly in the serialized model, or are noted as external.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: [
          { field: 'name' },
          { field: 'salary', type: 'number', filter: 'radius' },
        ],
      },
      actions: {
        'Apply radius 5 around 10': (el) => {
          el.registerFilter('radius', {
            predicate: (v, _r, _n, m) =>
              Math.abs(
                Number(v) - (m as { center: number; r: number }).center,
              ) <= (m as { center: number; r: number }).r,
          });
          el.setFilterModel({
            columns: { salary: { custom: { center: 10, r: 5 } } },
          });
        },
        'Only my team': (el) => {
          el.externalFilter = (row) => (row as { id: string }).id !== 'e2';
          el.refreshFilters();
        },
        'Clear external': (el) => {
          el.externalFilter = undefined;
          el.refreshFilters();
        },
      },
      state: (el) => JSON.stringify(el.getFilterModel()),
    },
  ],
  'TREE-A04-F16': [
    'Filter model API and persistence',
    'Saving stores the model. Selecting a view applies it and the filter UIs update to match. Editing the JSON updates the grid. The event log shows filterChanging and filterChanged with their source.',
    {
      data: treeOrg,
      props: {
        filterRow: true,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Apply saved view': (el) => {
          el.setFilterModel({
            version: 1,
            columns: {
              name: { conditions: [{ operator: 'contains', value: 'o' }] },
            },
          });
        },
        'Apply unknown column': (el) => {
          el.setFilterModel({
            columns: { nope: { operator: 'equals', value: 1 } },
          });
        },
        Clear: (el) => {
          el.clearFilters();
        },
      },
      events: ['war-filter-changing', 'war-filter-changed'],
      state: (el) => JSON.stringify(el.getFilterModel()),
    },
  ],
  'TREE-A04-F17': [
    'Match count announcements and empty state',
    "Each applied filter updates the status bar and the announcement once, after debounce. Zero matches shows an empty-state row with a 'Clear filters' button, and that row receives keyboard focus.",
    {
      data: treeOrg,
      props: {
        filterRow: true,
        announceMatches: true,
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
      },
      actions: {
        'Filter: no match': (el) => {
          el.quickSearch = 'zzz';
        },
        'Localized formatter': (el) => {
          el.matchCountFormatter = (c) => c.matches + ' resultados';
        },
        Assertive: (el) => {
          el.liveRegionPoliteness = 'assertive';
        },
      },
      state: (el) => JSON.stringify(el.getMatchCount()),
    },
  ],
  'TREE-A04-F18': [
    'Filtered descendant counts on parents',
    'Each parent badge updates whenever the filter changes. Collapsed parents show counts that remain accurate. With the filter cleared, the badges show totals or are hidden, depending on configuration.',
    {
      data: treeOrg,
      props: {
        showFilteredCounts: true,
        defaultExpandDepth: 2,
        filterModel: {
          version: 1,
          columns: { salary: { conditions: [{ operator: 'gt', value: 10 }] } },
        },
        columns: treeOrgColumns,
      },
      actions: {
        'Scope: children': (el) => {
          el.countScope = 'children';
        },
        'Scope: leaves': (el) => {
          el.countScope = 'leaves';
        },
        'Always show': (el) => {
          el.showFilteredCounts = 'always';
        },
      },
      state: (el) => JSON.stringify(el.getNodeMatchCount('r1')),
    },
  ],
  'TREE-A04-F19': [
    'Server-side sort and filter delegation',
    'A sort or filter change sends a request containing the sortModel, filterModel and quick search. In-flight requests are cancelled when they become stale. Loading indicators appear on the affected branches. An error shows a retry option and keeps the previous data.',
    {
      data: [],
      props: {
        operationsMode: 'server',
        sortable: true,
        filterRow: true,
        columns: [{ field: 'name' }],
        hasChildrenField: 'hasKids',
        dataSource: {
          getChildren: async (req) => {
            await new Promise((r) => setTimeout(r, 300));
            const rows =
              req.parentId === null
                ? [
                    { id: 'r1', name: 'North', hasKids: true },
                    { id: 'r2', name: 'South', hasKids: true },
                  ]
                : [
                    {
                      id: req.parentId + '-1',
                      name: 'Child of ' + req.parentId,
                    },
                  ];
            return { rows, matchCount: rows.length };
          },
        },
      },
      actions: {
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'desc' }]);
        },
        'Quick search': (el) => {
          el.quickSearch = 'North';
        },
      },
      events: [
        'war-sort-changed',
        'war-filter-changed',
        'war-query-loaded',
        'war-query-error',
      ],
    },
  ],
  'TREE-A04-F20': [
    'Large-tree sort and filter performance',
    'With the worker on, the UI thread stays responsive during sort and filter, and a progress bar appears for operations longer than 150 ms. Refining an existing filter (narrowing it) evaluates only the rows that are currently visible. The HUD shows the measured timings against the budget.',
    {
      data: treeGenerate(100, 2),
      props: {
        sortable: true,
        filterRow: true,
        incrementalFilter: true,
        workerProcessing: false,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Sort by id': (el) => {
          el.setSortModel([{ colId: 'id', sort: 'desc' }]);
        },
        'Filter Node 1': (el) => {
          el.setFilterModel({
            columns: { name: { operator: 'contains', value: 'Node 1' } },
          });
        },
        'Narrow to Node 12': (el) => {
          el.setFilterModel({
            columns: { name: { operator: 'contains', value: 'Node 12' } },
          });
        },
      },
      events: ['war-perf-metrics'],
      state: (el) => 'evaluations: ' + el.query.evalCount,
    },
  ],
};
