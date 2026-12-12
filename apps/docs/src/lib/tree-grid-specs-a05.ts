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

export const treeSpecsA05: Record<string, TreeSpec> = {
  'TREE-A05-F01': [
    'Single Row Selection',
    "Clicking a row highlights it and updates the side panel. Clicking another row moves the highlight. With allowDeselectOnClick on, clicking the selected row clears the selection. With selectionMode='none', clicking does not select anything.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'single',
      },
      actions: {
        'Mode: none': (el) => {
          el.selectionMode = 'none';
        },
        'Mode: single': (el) => {
          el.selectionMode = 'single';
        },
        'Toggle deselect on click': (el) => {
          el.allowDeselectOnClick = !el.allowDeselectOnClick;
        },
        'Preselect first row': (el) => {
          el.setSelection(['r1']);
        },
      },
      events: ['war-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F02': [
    'Multi Row Selection with Ctrl/Cmd and Shift',
    "A plain click replaces the selection (or toggles the row when 'toggle' is chosen). Ctrl/Cmd+click toggles a row and leaves the others selected. Shift+click selects every visible row between the anchor and the target. Shift+Ctrl+click adds a range to the existing selection. The counter updates on every change.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
      },
      actions: {
        'Click behavior: toggle': (el) => {
          el.clickBehavior = 'toggle';
        },
        'Click behavior: replace': (el) => {
          el.clickBehavior = 'replace';
        },
        'Range includes collapsed': (el) => {
          el.rangeIncludesCollapsed = !el.rangeIncludesCollapsed;
        },
        'Expand all': (el) => {
          el.expandAll();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F03': [
    'Keyboard Row Selection and Range Extension',
    'Arrow keys move focus. With selectOnFocus on, selection follows focus in single mode. Space toggles the focused row. Shift+Up/Down extends from the anchor. Shift+Home/End extends to the first/last visible row. Ctrl+Arrow moves focus while keeping the selection. Ctrl+A selects all selectable rows. Escape clears the selection when configured to do so.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
      },
      actions: {
        'Toggle selectOnFocus': (el) => {
          el.selectOnFocus = !el.selectOnFocus;
        },
        'Mode: single': (el) => {
          el.selectionMode = 'single';
        },
        'Mode: multiple': (el) => {
          el.selectionMode = 'multiple';
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F04': [
    'Checkbox Column Selection',
    'Ticking a checkbox selects the row without firing the preview. With checkboxOnly off, a row click also selects. Checkbox state and the row highlight stay in sync. Moving the column position re-renders the checkbox without losing state.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        checkboxOnly: true,
        cascadeMode: 'independent',
      },
      actions: {
        'Toggle checkboxSelection': (el) => {
          el.checkboxSelection = !el.checkboxSelection;
        },
        'Toggle checkboxOnly': (el) => {
          el.checkboxOnly = !el.checkboxOnly;
        },
        'Checkbox after tree label': (el) => {
          el.checkboxColumnPosition = 'afterTree';
        },
        'Checkbox first': (el) => {
          el.checkboxColumnPosition = 'first';
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F05': [
    'Tri-State Cascading Checkboxes',
    'Ticking a Department checks every Team and Person below it. Unticking one Person makes its Team and Department indeterminate. Ticking the last unchecked child turns its parent fully checked. Clicking an indeterminate parent checks all of its descendants.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        cascadeMode: 'cascade',
      },
      actions: {
        'Mode: independent': (el) => {
          el.cascadeMode = 'independent';
        },
        'Mode: cascade': (el) => {
          el.cascadeMode = 'cascade';
        },
        'Expand all': (el) => {
          el.expandAll();
        },
      },
      state: (el) =>
        'checked ' +
        el.getSelectedKeys().length +
        ', indeterminate ' +
        el.indeterminateKeys().length,
    },
  ],
  'TREE-A05-F06': [
    'Cascade Policies: Independent, Down-Only and Up-Only',
    'In independent mode, each checkbox toggles only itself and no indeterminate state appears. In down-only mode, a parent check cascades to its children but children never change the parent. In up-only mode, children completing a set check the parent, while a parent check affects only itself. Switching modes applies the chosen reconciliation policy.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        cascadeMode: 'independent',
      },
      actions: {
        'Direction: both': (el) => {
          el.setCascadeMode('cascade', {
            direction: 'both',
            onChange: 'recompute',
          });
        },
        'Direction: down': (el) => {
          el.setCascadeMode('cascade', {
            direction: 'down',
            onChange: 'recompute',
          });
        },
        'Direction: up': (el) => {
          el.setCascadeMode('cascade', {
            direction: 'up',
            onChange: 'recompute',
          });
        },
        'Independent, clear': (el) => {
          el.setCascadeMode('independent', { onChange: 'clear' });
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F07': [
    'Select-All Header Checkbox with Scope',
    'With a filter active, the header checkbox selects only the matching rows (plus their ancestors and descendants, according to the cascade rules). The header shows indeterminate when partially selected within the scope. Changing the scope updates the header state immediately.',
    {
      data: treeGenerate(10, 2),
      props: {
        columns: [{ field: 'name' }],
        selectionMode: 'multiple',
        selectAllCheckbox: true,
        checkboxSelection: true,
        cascadeMode: 'independent',
        selectAllScope: 'all',
        filterRow: true,
      },
      actions: {
        'Scope: all': (el) => {
          el.selectAllScope = 'all';
        },
        'Scope: filtered': (el) => {
          el.selectAllScope = 'filtered';
        },
        'Scope: currentPage': (el) => {
          el.selectAllScope = 'currentPage';
        },
        'Select all in scope': (el) => {
          el.selectAll();
        },
        'Deselect all in scope': (el) => {
          el.deselectAll();
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F08': [
    'Disabled and Non-Selectable Nodes',
    "Locked nodes cannot be selected by click, keyboard, range or select-all. Cascading from a parent skips locked descendants, and the parent's state is computed only from the selectable children. The tooltip explains why the node is locked.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        isRowSelectable: (n) => (n.row as { id: string }).id !== 'e2',
        disabledSelectionReason: () => 'Locked role',
      },
      actions: {
        'Predicate: none': (el) => {
          el.isRowSelectable = undefined;
        },
        'Predicate: odd ids': (el) => {
          el.isRowSelectable = (n) =>
            Number(n.id.replace(/\\D/g, '')) % 2 === 1;
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F09': [
    'Cell Selection Mode',
    'Clicking a cell selects only that cell. Ctrl/Cmd+click adds or removes cells. Selected cells are highlighted, and the focused cell has a distinct outline. Switching selectionUnit to row converts the behavior and clears cell selections.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        selectionUnit: 'cell',
        cellSelectionMode: 'multiple',
      },
      actions: {
        'Unit: row': (el) => {
          el.selectionUnit = 'row';
        },
        'Unit: cell': (el) => {
          el.selectionUnit = 'cell';
        },
        'Cell mode: single': (el) => {
          el.cellSelectionMode = 'single';
        },
        'Cell mode: multiple': (el) => {
          el.cellSelectionMode = 'multiple';
        },
      },
      events: ['war-cell-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedCells()),
    },
  ],
  'TREE-A05-F10': [
    'Rectangular Range Selection',
    'Dragging creates a rectangle highlight. Shift+Arrow grows or shrinks it from the anchor cell. Ctrl/Cmd+drag adds a second range. Dragging near the viewport edge auto-scrolls. An optional overlay shows the count and sum of the numeric cells in the ranges.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        selectionUnit: 'range',
        multiRange: true,
      },
      actions: {
        'Add range': (el) => {
          el.addRange({
            start: { rowKey: 'e1', columnId: 'name' },
            end: { rowKey: 'e3', columnId: 'salary' },
          });
        },
        'Clear ranges': (el) => {
          el.clearRanges();
        },
        'Toggle multiRange': (el) => {
          el.multiRange = !el.multiRange;
        },
      },
      events: ['war-range-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedRanges()),
    },
  ],
  'TREE-A05-F11': [
    'Programmatic Selection API',
    'Each button calls the corresponding method, and the console logs the call and its result. With expandToReveal on, the ancestors of the selected nodes expand. With emitEvent off, the change does not raise a user selection event.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
      },
      actions: {
        'Select e1': (el) => {
          el.selectRows(['e1']);
        },
        'Deselect e1': (el) => {
          el.deselectRows(['e1']);
        },
        'Toggle e2': (el) => {
          el.toggleRowSelection('e2');
        },
        'Select subtree o2': (el) => {
          el.selectSubtree('o2');
        },
        'Set selection': (el) => {
          el.setSelection(['e4', 'e5']);
        },
        Clear: (el) => {
          el.clearSelection();
        },
      },
      events: ['war-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F12': [
    'Selection Events with Cancelable Changes',
    'Every user action logs a single changing event followed by a changed event that includes the source (click, keyboard, checkbox, header, api, cascade, filter-reconcile). Exceeding the max cancels the change and shows a message. Confirming a bulk change applies it, and declining reverts it.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        maxSelection: 10,
      },
      actions: {
        'Max: 3': (el) => {
          el.maxSelection = 3;
        },
        'Max: off': (el) => {
          el.maxSelection = undefined;
        },
        Clear: (el) => {
          el.clearSelection();
        },
      },
      events: [
        'war-selection-changing',
        'war-selection-changed',
        'war-selection-limit',
      ],
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F13': [
    'Summary Values for Selected Rows',
    "Selecting rows updates the aggregates instantly. In 'leaves only' mode, selecting a region sums only its deals, with no double counting from parents. Switching to range selection computes over the selected numeric cells, and overlapping cells are counted once.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        selectionSummary: true,
        summaryColumns: ['salary'],
        cascadeMode: 'independent',
      },
      actions: {
        'Count: leaves': (el) => {
          el.summaryCountMode = 'leaves';
        },
        'Count: all': (el) => {
          el.summaryCountMode = 'all';
        },
        'Count: topmost': (el) => {
          el.summaryCountMode = 'topmost';
        },
        'Select East': (el) => {
          el.setSelection(['r1', 'e1', 'e2']);
        },
      },
      state: (el) => JSON.stringify(el.getSelectionSummary()),
    },
  ],
  'TREE-A05-F14': [
    'Selection Persistence Across Filtering',
    "Filtering hides some selected rows, and the badge shows the hidden count. With 'keep', clearing the filter restores the visible selection. With 'clearHidden', the hidden selected rows are deselected once and the change event has source 'filter-reconcile'. The parent tri-state follows the chosen visibility rule.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        cascadeMode: 'independent',
        selectionFilterPolicy: 'keep',
        filterRow: true,
      },
      actions: {
        'Select 3 rows': (el) => {
          el.setSelection(['e1', 'e5', 'e6']);
        },
        'Policy: keep': (el) => {
          el.selectionFilterPolicy = 'keep';
        },
        'Policy: clearHidden': (el) => {
          el.selectionFilterPolicy = 'clearHidden';
        },
        'Filter: Dan': (el) => {
          el.setFilterModel({
            columns: { name: { operator: 'contains', value: 'Dan' } },
          });
        },
        'Clear filter': (el) => {
          el.clearFilters();
        },
      },
      state: (el) => JSON.stringify(el.selection.getSelectionCounts()),
    },
  ],
  'TREE-A05-F15': [
    'Selection Persistence Across Paging',
    "Selections remain when switching pages and are restored when a page is revisited. After select-all on a page, a banner offers 'Select all 2,000'. Accepting it marks the selection as logical-all with exclusions, without loading every row.",
    {
      data: treeGenerate(50, 1),
      props: {
        columns: [{ field: 'name' }],
        selectionMode: 'multiple',
        checkboxSelection: true,
        selectAllCheckbox: true,
        pagination: true,
        pageSize: 10,
        selectionSummary: true,
      },
      actions: {
        'Select all matching': (el) => {
          el.selectAll({ scope: 'all' });
        },
        'Page size 25': (el) => {
          el.pageSize = 25;
        },
        'Page size 10': (el) => {
          el.pageSize = 10;
        },
        'Next page': (el) => {
          el.goToPage(Number(el.page ?? 0) + 1);
        },
      },
      events: ['war-page-changed', 'war-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectionModel()),
    },
  ],
  'TREE-A05-F16': [
    'Selection with Lazy-Loaded Children',
    "Ticking an unloaded root shows it as checked. Expanding it loads children that are all checked. Unticking one child makes the parent indeterminate, and the model records an exclusion. Selection made during a pending load applies once the load resolves. A failed load keeps the parent's intent and shows a retry option.",
    {
      data: [
        { id: 'r', name: 'Storage', kids: true },
        { id: 's', name: 'Archive', kids: true },
      ],
      props: {
        columns: [{ field: 'name' }],
        selectionMode: 'multiple',
        checkboxSelection: true,
        hasChildrenField: 'kids',
        loadChildren: (node) =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  rows: [
                    { id: node.id + '-a', name: 'A' },
                    { id: node.id + '-b', name: 'B' },
                  ],
                }),
              600,
            ),
          ),
      },
      actions: {
        'Show model': (el) => {
          void el.resolveSelection();
        },
      },
      state: (el) => JSON.stringify(el.getSelectionModel()),
    },
  ],
  'TREE-A05-F17': [
    'Selection Stability Across Sorting, Moves and Data Refresh',
    "With getRowId on, the selected alerts remain selected through refreshes and moves, and the parent tri-states recompute. With getRowId off, a warning explains that selection is reset on refresh. Deleting a selected row emits a change with source 'data-reconcile' under the drop policy.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        sortable: true,
        getRowId: (r) => (r as { id: string }).id,
      },
      actions: {
        'Select 3': (el) => {
          el.setSelection(['e1', 'e4', 'e6']);
        },
        'Re-sort': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'asc' }]);
        },
        'Delete e1': (el) => {
          el.applyTransaction({ remove: [{ id: 'e1' }] });
        },
        'Move e4 to o1': (el) => {
          el.applyTransaction({ move: [{ id: 'e4', newParentId: 'o1' }] });
        },
      },
      events: ['war-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F18': [
    'Collapsed-Subtree Indicators and Selected-Only View',
    "Collapsed parents with selected descendants show the indicator. 'Show selected only' filters the view to the selected rows plus their ancestors, with the ancestors visually de-emphasized if they are not themselves selected. 'Expand to selection' opens exactly the branches needed to reveal every selected row.",
    {
      data: treeOrg,
      props: {
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        cascadeMode: 'independent',
        selectedDescendantIndicator: 'badge',
      },
      actions: {
        'Select deep rows': (el) => {
          el.setSelection(['e1', 'e2', 'e6']);
        },
        'Indicator: dot': (el) => {
          el.selectedDescendantIndicator = 'dot';
        },
        'Indicator: badge': (el) => {
          el.selectedDescendantIndicator = 'badge';
        },
        'Show selected only': (el) => {
          el.showSelectedOnly = !el.showSelectedOnly;
        },
        'Expand to selection': (el) => {
          el.expandToSelection();
        },
      },
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A05-F19': [
    'Selection State Save and Restore',
    'Saving produces a versioned JSON object. Remounting and restoring reproduces the identical visual and logical selection. Corrupted or incompatible-version input is rejected with a clear error event, and the current selection is left unchanged.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
      },
      actions: {
        'Select o1 and e4': (el) => {
          el.setSelection(['o1', 'e4']);
        },
        'Save to localStorage': (el) => {
          localStorage.setItem(
            'tree-selection',
            JSON.stringify(el.getSelectionState()),
          );
        },
        Restore: (el) => {
          el.setSelectionState(
            JSON.parse(localStorage.getItem('tree-selection') ?? '{}'),
          );
        },
        'Corrupt and restore': (el) => {
          el.setSelectionState({ version: 9 });
        },
        Clear: (el) => {
          el.clearSelection();
        },
      },
      events: ['war-selection-changed', 'war-selection-state-restored'],
      state: (el) => JSON.stringify(el.getSelectionState()),
    },
  ],
  'TREE-A05-F20': [
    'Accessible Selection Announcements',
    'Each action produces at most one announcement summarizing the result (the node state and the total selected count). Range extension via the keyboard announces the range size. Templates and locale changes alter the wording immediately.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeOrgColumns,
        selectionMode: 'multiple',
        checkboxSelection: true,
        announceSelection: true,
        announcementDebounceMs: 250,
      },
      actions: {
        'Debounce 0': (el) => {
          el.announcementDebounceMs = 0;
        },
        'Debounce 750': (el) => {
          el.announcementDebounceMs = 750;
        },
        'German messages': (el) => {
          el.selectionMessages = { summary: '{count} ausgewaehlt' };
        },
        'English messages': (el) => {
          el.selectionMessages = { summary: '{count} selected' };
        },
      },
      state: (el) => String(el.selection.announcement),
    },
  ],
  'TREE-A05-F21': [
    'Large-Tree Selection Performance',
    'The benchmark buttons run the operations and display the timings. Selecting the root of a 100k-node tree updates the visible rows within one frame budget target, and the indeterminate states remain correct. Scrolling during and after a bulk change stays smooth.',
    {
      data: treeGenerate(100, 2),
      props: {
        columns: [{ field: 'name' }],
        selectionMode: 'multiple',
        checkboxSelection: true,
        selectionSummary: true,
      },
      actions: {
        'Select root': (el) => {
          el.selectRows(['n1']);
        },
        'Select all': (el) => {
          el.selectAll();
        },
        'Clear all': (el) => {
          el.clearSelection();
        },
      },
      state: (el) => 'last update ' + el.selection.lastMs.toFixed(1) + ' ms',
    },
  ],
};
