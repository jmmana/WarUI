import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA04: Record<string, PivotSpec> = {
  'PIVO-A04-F01': [
    'Nested row headers',
    'Adding a row field inserts a new header level. Reordering the fields rebuilds the hierarchy in the new order. Removing a field collapses that level, and the parent values re-aggregate from the remaining levels.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Swap row fields': (el: any) => {
          el.rows = [...el.rows].reverse();
        },
      },
      state: (el) =>
        JSON.stringify((el as any).getRowHeaderTree().map((n: any) => n.label)),
    },
  ],
  'PIVO-A04-F02': [
    'Nested column headers',
    'Each column field adds a header row. Parent header cells span all of their descendant columns. When two value fields are present, an additional header row labels each value.',
    {
      props: {
        rows: ['region'],
        columns: ['category', 'region'],
        values: [{ field: 'revenue' }, { field: 'units' }],
      },
      state: (el) =>
        JSON.stringify(
          (el as any).getColumnHeaderTree().map((n: any) => n.label),
        ),
    },
  ],
  'PIVO-A04-F03': [
    'Expand and collapse a single member',
    "Clicking a toggle collapses that member's children and shows its aggregate value. Clicking again restores the children. Each change logs memberExpandChange with axis, path and the new state.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Toggle East': (el: any) => {
          el.toggleMember('rows', ['East']);
        },
        'Expand East': (el: any) => {
          el.expandMember('rows', ['East']);
        },
      },
      state: (el) => String((el as any).isMemberExpanded('rows', ['East'])),
    },
  ],
  'PIVO-A04-F04': [
    'Expand and collapse by level',
    "Collapsing the Country level hides all cities under every country while regions stay expanded. Expanding a level reveals that level's children for every member, but does not cascade beyond that level.",
    {
      props: {
        rows: ['region', 'category', 'customerId'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Collapse level 1': (el: any) => {
          el.collapseLevel('rows', 1);
        },
        'Expand level 1': (el: any) => {
          el.expandLevel('rows', 1);
        },
      },
    },
  ],
  'PIVO-A04-F05': [
    'Expand all and collapse all',
    'Collapse all leaves only top-level members visible. Expand all reveals every leaf. Moving the initialExpandDepth slider re-initializes the grid at that depth.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Collapse all rows': (el: any) => {
          el.collapseAll('rows');
        },
        'Expand all': (el: any) => {
          el.expandAll();
        },
      },
    },
  ],
  'PIVO-A04-F06': [
    'Compact layout form',
    "All levels share one header column, and each level is indented by compactIndent multiplied by its depth. The column header displays the configured caption, which defaults to 'Row Labels'.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        compactIndent: 20,
      },
      actions: {
        'Indent 8': (el: any) => {
          el.compactIndent = 8;
        },
        'Indent 32': (el: any) => {
          el.compactIndent = 32;
        },
      },
    },
  ],
  'PIVO-A04-F07': [
    'Outline layout form',
    'There is one header column per row field. A parent label occupies its own row, and its children start on the next row in the next column.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'outline',
        fieldHeaderCaptions: { region: 'Area' },
      },
    },
  ],
  'PIVO-A04-F08': [
    'Tabular layout form',
    "Each parent label appears on the same row as its first child. When merging is on, the parent cell spans vertically across all of its children's rows.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'tabular',
        rowSubtotals: 'none',
        mergeRepeatedHeaderCells: true,
      },
      actions: {
        'Merge off': (el: any) => {
          el.mergeRepeatedHeaderCells = false;
        },
      },
    },
  ],
  'PIVO-A04-F09': [
    'Repeat item labels',
    "When on, every child row shows its ancestors' labels. When the dimmed style is chosen, repeated labels render at reduced emphasis. The option has no effect in compact form, and the control explains why.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'tabular',
        rowSubtotals: 'none',
        repeatItemLabels: true,
      },
      actions: {
        'Repeat off': (el: any) => {
          el.repeatItemLabels = false;
        },
      },
    },
  ],
  'PIVO-A04-F10': [
    'Row subtotal placement',
    'With bottom placement, a labeled subtotal row follows each group. With top placement in compact or outline form, subtotal values appear on the parent row itself. With none, no subtotal rows or values are rendered.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'tabular',
        rowSubtotals: 'bottom',
      },
      actions: {
        Top: (el: any) => {
          el.rowSubtotals = 'top';
        },
        Bottom: (el: any) => {
          el.rowSubtotals = 'bottom';
        },
        None: (el: any) => {
          el.rowSubtotals = 'none';
        },
      },
    },
  ],
  'PIVO-A04-F11': [
    'Row grand total placement',
    'The grand-total row moves to the chosen edge. When pinning is on, the row stays fixed at that edge during vertical scrolling. With none, the row is removed.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        rowGrandTotal: 'top',
        pinGrandTotal: true,
      },
      actions: {
        Bottom: (el: any) => {
          el.rowGrandTotal = 'bottom';
        },
        None: (el: any) => {
          el.rowGrandTotal = 'none';
        },
      },
    },
  ],
  'PIVO-A04-F12': [
    'Column subtotal and grand total placement',
    'With top placement, the total columns render before their member columns in reading order. With bottom, they render after. In RTL, top and bottom follow reading direction rather than physical left and right.',
    {
      props: {
        rows: ['region'],
        columns: ['category', 'region'],
        values: [{ field: 'revenue' }],
        columnSubtotals: 'top',
      },
      actions: {
        'Subtotals bottom': (el: any) => {
          el.columnSubtotals = 'bottom';
        },
        'Grand total first': (el: any) => {
          el.columnGrandTotal = 'top';
        },
      },
    },
  ],
  'PIVO-A04-F13': [
    'Empty row and column suppression',
    'Turning suppression on removes the fully empty rows and columns, and the visible counts update in a status line. Remaining empty cells display the configured emptyCellText.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'units', aggregate: 'sum' }],
        suppressEmptyRows: true,
        suppressEmptyColumns: true,
        treatZeroAsEmpty: true,
      },
    },
  ],
  'PIVO-A04-F14': [
    'Column auto-sizing',
    'Choosing content mode widens each column to its widest visible value, within the min and max bounds. When expand is selected as a trigger, newly revealed columns size themselves automatically.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        columns: ['category'],
        autoSizeColumns: 'both',
        minColumnWidth: 80,
        maxColumnWidth: 220,
      },
      actions: {
        'Auto-size all': (el: any) => {
          el.autoSizeAllColumns();
        },
      },
    },
  ],
  'PIVO-A04-F15': [
    'Interactive column resizing',
    'Dragging a header edge resizes the column in real time. Double-clicking the edge auto-fits it. Resizing a parent header distributes the new width across its children according to the selected mode.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        columns: ['category'],
        resizableColumns: true,
        minColumnWidth: 60,
        maxColumnWidth: 300,
      },
      actions: {
        'Set Books to 200': (el: any) => {
          el.setColumnWidth('Books@0', 200);
        },
      },
    },
  ],
  'PIVO-A04-F16': [
    'Frozen column headers',
    'While scrolling, all header rows stay visible. With page scroll, the headers stick below the configured offset.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        stickyOffsetTop: 0,
      },
      actions: {
        'Freeze off': (el: any) => {
          el.freezeColumnHeaders = false;
        },
      },
    },
  ],
  'PIVO-A04-F17': [
    'Frozen row headers',
    'The frozen columns stay at the leading edge while the value columns scroll beneath them, and a shadow marks the boundary. In RTL, the frozen columns sit on the right.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'outline',
        freezeRowHeaders: 1,
        frozenShadow: true,
      },
      actions: {
        'Freeze 2': (el: any) => {
          el.freezeRowHeaders = 2;
        },
      },
    },
  ],
  'PIVO-A04-F18': [
    'Wrapped header text',
    'With wrapping on, labels break across lines and each header row grows to its tallest cell. Text beyond the maximum line count ends with an ellipsis, and the full text is available as a tooltip.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        columns: ['category'],
        wrapHeaderText: true,
        headerMaxLines: 2,
      },
      actions: {
        '3 lines': (el: any) => {
          el.headerMaxLines = 3;
        },
      },
    },
  ],
  'PIVO-A04-F19': [
    'Flat-table view toggle',
    'Flat view shows the columns Region, Country, Year and Revenue, with one row per combination. Switching back restores the expand state and layout exactly as before.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        columns: ['category'],
      },
      actions: {
        'Toggle view': (el: any) => {
          el.toggleViewMode();
        },
        'Flat totals': (el: any) => {
          el.flatIncludeTotals = !el.flatIncludeTotals;
        },
      },
      state: (el) => (el as any).viewMode,
    },
  ],
  'PIVO-A04-F20': [
    'Per-field layout form overrides',
    "Region occupies its own column, while Country and City share an indented column. Changing one field's form re-renders only the affected columns.",
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'compact',
        fieldOptions: { category: { layoutForm: 'tabular' } },
      },
    },
  ],
  'PIVO-A04-F21': [
    'Layout and expansion state persistence',
    'Saving and then restoring after a reload reproduces the identical view. After a data refresh, members that still exist keep their expand state, while new members follow initialExpandDepth.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', aggregate: 'sum' }],
        layoutForm: 'outline',
      },
      actions: {
        'Collapse East': (el: any) => {
          el.collapseMember(['East']);
        },
        'Round trip': (el: any) => {
          el.setLayoutState(el.getLayoutState());
        },
      },
      state: (el) =>
        JSON.stringify((el as any).getLayoutState().expansion.rows),
    },
  ],
};
