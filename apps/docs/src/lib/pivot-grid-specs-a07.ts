import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA07: Record<string, PivotSpec> = {
  'PIVO-A07-F01': [
    'Expand and Collapse Hierarchy Members',
    "Clicking the expander icon on 'Europe' inserts its country rows directly beneath it with subtotals, and the icon changes to the collapsed-state glyph. Clicking again removes the child rows. With drillDown.enabled off, expander icons are hidden and headers are static. The event log shows memberExpanding, then memberExpanded, with the member path.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Expand North': (el: any) => {
          el.expandMember('rows', ['North']);
        },
        'Collapse North': (el: any) => {
          el.collapseMember('rows', ['North']);
        },
        'Veto expansions': (el: any) => {
          el.addEventListener(
            'war-member-expanding',
            (e: Event) => e.preventDefault(),
            { once: true },
          );
        },
        'Toggle South': (el: any) => {
          el.toggleMember('rows', ['South']);
        },
      },
      events: [
        'war-member-expanding',
        'war-member-expanded',
        'war-member-collapsed',
      ],
      state: (el) =>
        JSON.stringify(el.getVisibleMembers('rows').map((m: any) => m.label)),
    },
  ],
  'PIVO-A07-F02': [
    'Level-Wide Drill Down and Drill Up',
    "Choosing 'Country' and pressing Expand Level expands every Region so that all countries are visible, while cities stay hidden. Collapse All returns to the top-level members only. The plus and minus buttons on the field chips perform the same operations.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Expand level 0': (el: any) => {
          el.expandLevel('rows', 0);
        },
        'Collapse level 0': (el: any) => {
          el.collapseLevel('rows', 0);
        },
        'Expand all': (el: any) => {
          el.expandAll();
        },
        'Collapse all': (el: any) => {
          el.collapseAll();
        },
      },
      events: ['war-level-expand-change', 'war-expand-all-change'],
      state: (el) => el.getVisibleMembers('rows').length + ' visible members',
    },
  ],
  'PIVO-A07-F03': [
    'Drill-Through to Detail Grid Panel',
    "Double-clicking 'Germany / Q3' opens a bottom panel titled 'Germany · Q3 · Revenue (42 records)', which lists invoice rows. The sum of the Revenue column in the detail footer equals the clicked cell value. Double-clicking another cell replaces the panel contents. Pressing Escape inside the panel closes it and returns focus to the source cell.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        drillThroughOptions: {
          enabled: true,
          display: 'panel',
          searchable: true,
          exportCsv: true,
        },
      },
      actions: {
        'Drill into North / Books': (el: any) => {
          el.drillThrough({
            area: 'data',
            rowPath: ['North', 'Books'],
            colPath: [],
            measure: 'revenue',
            kind: 'subtotal',
          });
        },
        'Close panel': (el: any) => {
          el.closeDrillThrough();
        },
        'Veto opening': (el: any) => {
          el.addEventListener(
            'war-drill-through-opening',
            (e: Event) => e.preventDefault(),
            { once: true },
          );
        },
      },
      events: [
        'war-drill-through-opening',
        'war-drill-through-opened',
        'war-drill-through-closed',
      ],
      state: (el) =>
        JSON.stringify(
          el.getCellRecordQuery({
            area: 'data',
            rowPath: ['North'],
            colPath: [],
          }).rowPath,
        ),
    },
  ],
  'PIVO-A07-F04': [
    'Drill-Through in Modal Dialog',
    'Double-clicking a cell opens a centered modal containing the detail grid. The background is inert. Escape or the close button dismisses the dialog and returns focus to the cell. Below the breakpoint the dialog renders full-screen.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        drillThroughOptions: {
          enabled: true,
          display: 'dialog',
          dialog: { title: '{path}: {measure} ({count} records)', size: 'md' },
        },
      },
      actions: {
        'Open dialog': (el: any) => {
          el.drillThrough({
            area: 'total',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
            kind: 'subtotal',
          });
        },
        'Switch to panel': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            display: 'panel',
          };
        },
        'Switch to dialog': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            display: 'dialog',
          };
        },
        Close: (el: any) => {
          el.closeDrillThrough();
        },
      },
      events: ['war-drill-through-opened', 'war-drill-through-closed'],
      state: (el) => el.drillThroughOptions.display,
    },
  ],
  'PIVO-A07-F05': [
    'Drill-Through on Totals, Subtotals and Filtered Context',
    "Drilling through the Europe subtotal lists records across all European countries for that column, limited to Online. The 'Show query' readout displays criteria such as Region=Europe; Year=2024; Channel=Online. When the record count exceeds maxRecords, a truncation notice appears with the total count.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        drillThroughOptions: {
          enabled: true,
          allowOnTotals: true,
          allowOnGrandTotal: true,
          maxRecords: 100,
        },
      },
      actions: {
        'Grand total': (el: any) => {
          el.drillThrough({
            area: 'total',
            rowPath: [],
            colPath: [],
            measure: 'revenue',
            kind: 'grandTotal',
          });
        },
        'Subtotal North': (el: any) => {
          el.drillThrough({
            area: 'total',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
            kind: 'subtotal',
          });
        },
        'Disallow totals': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            allowOnTotals: false,
          };
        },
        'Max 5 records': (el: any) => {
          el.drillThroughOptions = { ...el.drillThroughOptions, maxRecords: 5 };
        },
      },
      state: (el) =>
        JSON.stringify(
          el.getCellRecordQuery({
            area: 'total',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
          }),
        ),
    },
  ],
  'PIVO-A07-F06': [
    'Single Cell Selection and Keyboard Navigation',
    "Clicking a cell highlights it and the readout shows 'Row: Europe > Germany, Col: 2024 > Q3, Value: 128,400'. Arrow keys move the highlight and scroll it into view. Ctrl+Home jumps to the first data cell. With mode=none, clicks do not select.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: { mode: 'cell' },
      },
      actions: {
        'Select first cell': (el: any) => {
          el.setActiveCell(0, 0);
        },
        'Select cell 1,1': (el: any) => {
          el.setActiveCell(1, 1);
        },
        Clear: (el: any) => {
          el.clearSelection();
        },
      },
      events: ['war-active-cell-change', 'war-selection-change'],
      state: (el) =>
        JSON.stringify(
          el.getActiveCell()
            ? { row: el.getActiveCell().row, col: el.getActiveCell().col }
            : null,
        ),
    },
  ],
  'PIVO-A07-F07': [
    'Range and Multi-Range Selection',
    'Dragging from Germany/Q1 to Spain/Q2 highlights a 3x2 block and the summary bar updates live. Ctrl+drag adds a second disjoint block and the summary covers both. Shift+Arrow extends the range from the anchor.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: {
          mode: 'multiRange',
          showSummary: true,
          summaryAggregates: ['count', 'sum', 'avg'],
          headerSelection: true,
        },
      },
      actions: {
        'Select range': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 2, c2: 2 }]);
        },
        'Two ranges': (el: any) => {
          el.setSelectedRanges([
            { r1: 0, c1: 0, r2: 1, c2: 1 },
            { r1: 2, c1: 2, r2: 3, c2: 3 },
          ]);
        },
        'Include totals': (el: any) => {
          el.selection = { ...el.selection, summaryIncludesTotals: true };
        },
        Clear: (el: any) => {
          el.clearSelection();
        },
      },
      events: ['war-selection-change'],
      state: (el) =>
        JSON.stringify(
          el.getSelectedRanges().map((r: any) => [r.r1, r.c1, r.r2, r.c2]),
        ),
    },
  ],
  'PIVO-A07-F08': [
    'Header Selection',
    "Clicking '2024' highlights the 2024 header and every data cell in its Q1-Q4 columns, plus the 2024 total column when headerIncludesTotals is on. Ctrl+click on 'Europe' adds that row slice to the selection. Clicking the expander icon still toggles expansion and does not select.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: {
          mode: 'multiRange',
          showSummary: true,
          summaryAggregates: ['count', 'sum', 'avg'],
          headerSelection: true,
        },
      },
      actions: {
        'Select North': (el: any) => {
          el.selectMember('rows', ['North']);
        },
        'Add South': (el: any) => {
          el.selectMember('rows', ['South'], { additive: true });
        },
        'Select a column': (el: any) => {
          el.selectMember('columns', [el.getMembers('columns')[0].label]);
        },
        'Include totals': (el: any) => {
          el.selection = { ...el.selection, headerIncludesTotals: true };
        },
      },
      events: ['war-selection-change'],
      state: (el) => el.getSelectedRanges().length + ' selected cells',
    },
  ],
  'PIVO-A07-F09': [
    'Copy Selection to Clipboard as TSV with Headers',
    "Selecting Germany-Spain x Q1-Q2 and pressing Ctrl+C, then pasting into the textarea, produces a header row of Q1 and Q2 labels and one row per country, with the country label as the first column, separated by tabs. With includeHeaders off, only the values are copied. A brief toast confirms '6 cells copied'.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: { mode: 'range' },
        clipboard: { includeHeaders: true },
      },
      actions: {
        'Select all': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 20, c2: 20 }]);
        },
        Copy: (el: any) => {
          el.copySelection();
        },
        'Cancel copies': (el: any) => {
          el.addEventListener(
            'war-before-copy',
            (e: Event) => e.preventDefault(),
            { once: true },
          );
        },
        'Select first row': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 0, c2: 3 }]);
        },
      },
      events: ['war-before-copy', 'war-copied'],
      state: (el) => el.getSelectionAsTsv().split('\n').slice(0, 3).join(' | '),
    },
  ],
  'PIVO-A07-F10': [
    'Copy Options: Raw vs Formatted, Header Layout and HTML Flavor',
    "The preview pane updates immediately as options change. Raw mode copies 128400.5 where formatted mode copies '$128,400.50'. Flattened layout emits a single header column 'Europe > Germany > Berlin'. Repeated layout fills parent labels on every row.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: { mode: 'range' },
        clipboard: { includeHeaders: true },
      },
      actions: {
        'Select all': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 20, c2: 20 }]);
        },
        'Raw values': (el: any) => {
          el.clipboard = { ...el.clipboard, valueFormat: 'raw' };
        },
        'Formatted values': (el: any) => {
          el.clipboard = { ...el.clipboard, valueFormat: 'formatted' };
        },
        'Flat headers': (el: any) => {
          el.clipboard = {
            ...el.clipboard,
            headerLayout: 'flat',
            pathSeparator: ' > ',
          };
        },
        'No totals': (el: any) => {
          el.clipboard = { ...el.clipboard, includeTotals: false };
        },
        'Add HTML': (el: any) => {
          el.clipboard = { ...el.clipboard, includeHtml: true };
        },
      },
      events: ['war-copied'],
      state: (el) => el.getSelectionAsTsv().split('\n').slice(0, 3).join(' | '),
    },
  ],
  'PIVO-A07-F11': [
    'Built-in Context Menu',
    "Right-clicking a data cell shows Drill Through, Copy and Copy with Headers. Right-clicking a header shows Expand/Collapse, Expand Level, Collapse Level, Select Member and Pin. Inapplicable items are disabled with a reason, for example Drill Through on a calculated measure. Disabling the menu restores the browser's native menu.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        contextMenu: { enabled: true },
        selection: { mode: 'cell' },
      },
      actions: {
        'Open on data cell': (el: any) => {
          el.openContextMenu(
            { area: 'data', rowPath: ['North'], colPath: [] },
            40,
            40,
          );
        },
        'Open on row header': (el: any) => {
          el.openContextMenu(
            { area: 'rowHeader', rowPath: ['North'], colPath: [] },
            40,
            40,
          );
        },
        Close: (el: any) => {
          el.closeContextMenu();
        },
      },
      events: ['war-context-menu-opening', 'war-context-menu-item-click'],
      state: (el) =>
        el.shadowRoot.querySelectorAll('.context-menu [data-item]').length +
        ' items',
    },
  ],
  'PIVO-A07-F12': [
    'Custom Context Menu Items',
    "'Flag for review' appears only where the rule allows. Clicking it outlines the cell and logs the cell descriptor. The submenu opens on hover or Right arrow. Hiding built-ins leaves only the custom items.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        contextMenu: {
          enabled: true,
          items: [
            {
              id: 'note',
              label: 'Add note',
              onClick: (c: any) => console.log(c.target),
            },
            {
              id: 'more',
              label: 'More',
              children: [
                {
                  id: 'a',
                  label: 'Option A',
                  children: [{ id: 'a1', label: 'Deep option' }],
                },
              ],
            },
          ],
        },
      },
      actions: {
        'Open menu': (el: any) => {
          el.openContextMenu(
            { area: 'data', rowPath: ['North'], colPath: [] },
            40,
            40,
          );
        },
        'Disable note': (el: any) => {
          el.contextMenu = {
            ...el.contextMenu,
            items: el.contextMenu.items.map((i: any) =>
              i.id === 'note' ? { ...i, disabled: true } : i,
            ),
          };
        },
        'Factory adds item': (el: any) => {
          el.contextMenu = {
            ...el.contextMenu,
            itemFactory: (_t: any, d: any[]) => [
              ...d,
              { id: 'factory', label: 'From factory' },
            ],
          };
        },
      },
      events: ['war-context-menu-item-click'],
      state: (el) => JSON.stringify(el.contextMenu.items.map((i: any) => i.id)),
    },
  ],
  'PIVO-A07-F13': [
    'Cell and Header Tooltips',
    "Hovering a cell for the delay shows the tooltip near the pointer. Keyboard focus shows it anchored to the cell. Moving away hides it after hideDelay. The custom template shows '+8% vs Q2'.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        tooltip: { enabled: true, showDelay: 200, showRecordCount: true },
      },
      actions: {
        'Delay 0': (el: any) => {
          el.tooltip = { ...el.tooltip, showDelay: 0 };
        },
        'Delay 800': (el: any) => {
          el.tooltip = { ...el.tooltip, showDelay: 800 };
        },
        'Custom template': (el: any) => {
          el.tooltip = {
            ...el.tooltip,
            template: (t: any) => 'Value: ' + t.formatted,
          };
        },
        'Hide record count': (el: any) => {
          el.tooltip = { ...el.tooltip, showRecordCount: false };
        },
      },
      events: ['war-tooltip-showing'],
      state: (el) => JSON.stringify(el.tooltip),
    },
  ],
  'PIVO-A07-F14': [
    'Cell and Header Interaction Events',
    'Hovering a Germany cell highlights the Germany bar in the chart, and the log shows cellPointerEnter with rowPath, colPath, measure and value. Clicking logs cellClick with modifier keys. A double-click logs cellDoubleClick, and drill-through still occurs unless it is prevented.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        hoverThrottleMs: 50,
        drillThroughOptions: { enabled: true },
      },
      actions: {
        'Throttle 0': (el: any) => {
          el.hoverThrottleMs = 0;
        },
        'Throttle 200': (el: any) => {
          el.hoverThrottleMs = 200;
        },
        'Veto double click': (el: any) => {
          el.addEventListener(
            'war-cell-double-click',
            (e: Event) => e.preventDefault(),
            { once: true },
          );
        },
      },
      events: [
        'war-cell-click',
        'war-cell-double-click',
        'war-cell-context-menu',
        'war-cell-pointer-enter',
        'war-cell-pointer-leave',
        'war-header-click',
        'war-header-double-click',
      ],
      state: (el) => el.hoverThrottleMs + 'ms throttle',
    },
  ],
  'PIVO-A07-F15': [
    'Member Pinning',
    "Pinning 'Our Brand' to the top moves it into a frozen region above the scrollable rows, with a pin icon. It stays there when the sort changes or the grid scrolls. Unpinning returns it to its sorted position. The same actions are available in the header context menu.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        pinning: { enabled: true },
      },
      actions: {
        'Pin West': (el: any) => {
          el.pinMember(['West']);
        },
        'Pin East': (el: any) => {
          el.pinMember(['East']);
        },
        'Unpin all': (el: any) => {
          for (const p of el.getPinnedMembers()) el.unpinMember(p);
        },
        'Sort descending': (el: any) => {
          el.setFieldSort('region', { order: 'desc' });
        },
      },
      events: ['war-member-pinned', 'war-member-unpinned'],
      state: (el) => JSON.stringify(el.getPinnedMembers()),
    },
  ],
  'PIVO-A07-F16': [
    'Member API',
    "Entering 'Europe/Germany' and pressing Get prints the member's caption, level, childCount, isExpanded and pinned status. Scroll To brings the member into view and briefly highlights it. An invalid path prints null and a descriptive message.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Expand North via handle': (el: any) => {
          el.getMember(['North'], 'rows')?.expand();
        },
        'Collapse North via handle': (el: any) => {
          el.getMember(['North'], 'rows')?.collapse();
        },
        'Scroll to member': (el: any) => {
          el.scrollToMember(['West', 'Toys']);
        },
      },
      events: ['war-member-expanded', 'war-member-collapsed'],
      state: (el) =>
        JSON.stringify(
          el
            .getMembers('rows')
            .map((m: any) => [m.label, m.isExpanded, m.childCount]),
        ),
    },
  ],
  'PIVO-A07-F17': [
    'Cell API',
    'Get Value prints the raw and formatted values. Scroll & Flash scrolls the cell into view and pulses its background briefly. Get Records prints the record count and the first 5 records. Sum Selected iterates the current selection and prints the total.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        selection: { mode: 'range' },
      },
      actions: {
        'Select first two cells': (el: any) => {
          el.setSelectedRanges([{ r1: 0, c1: 0, r2: 1, c2: 0 }]);
        },
        'Flash cell 0,0': (el: any) => {
          el.flashCell(0, 0);
        },
        'Scroll to last row': (el: any) => {
          el.scrollToCell(20, 0);
        },
      },
      state: (el) =>
        JSON.stringify([
          el.getCell(['North'], [], {
            aggregateCollapsed: true,
            measure: 'revenue',
          })?.value,
          el.getCell(['North', 'Books'], [], {
            aggregateCollapsed: true,
            measure: 'revenue',
          })?.value,
        ]),
    },
  ],
  'PIVO-A07-F18': [
    'Configurable Drill-Through Detail Grid',
    'Drill-through shows only the chosen columns in the chosen order, with currency and date formatting. Typing in search filters the records and updates the count. The Export button downloads a CSV of the currently filtered detail rows, named after the drill path.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        drillThroughOptions: {
          enabled: true,
          searchable: true,
          exportCsv: true,
          csvBom: true,
          defaultSort: { field: 'revenue', direction: 'desc' },
          columns: [
            { field: 'region', header: 'Region' },
            { field: 'category', header: 'Category' },
            {
              field: 'revenue',
              header: 'Revenue',
              formatter: (v: any) => '$' + v,
            },
          ],
        },
      },
      actions: {
        'Open details': (el: any) => {
          el.drillThrough({
            area: 'total',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
            kind: 'subtotal',
          });
        },
        'Source order columns': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            columns: undefined,
          };
        },
        'Export CSV': (el: any) => {
          (window as any).__csv = el.exportDrillThroughCsv();
        },
      },
      events: ['war-drill-through-export'],
      state: (el) =>
        String((window as any).__csv ?? '')
          .split('\n')
          .slice(0, 2)
          .join(' | '),
    },
  ],
  'PIVO-A07-F19': [
    'Asynchronous and Server-Side Drill-Through',
    "Drill-through opens immediately with a loading skeleton and a Cancel button. Records then render with a 'Page 1 of 12' paginator. Cancelling aborts the request and closes the view. A simulated error shows an inline message and a Retry action.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        drillThroughOptions: {
          enabled: true,
          serverSide: true,
          pageSize: 5,
          requestTimeoutMs: 1000,
          dataProvider: (req: any) =>
            new Promise((resolve, reject) => {
              const t = setTimeout(
                () =>
                  resolve({
                    records: [
                      { region: req.query.rowPath[0], note: 'server row' },
                    ],
                    total: 1,
                  }),
                400,
              );
              req.signal.addEventListener('abort', () => {
                clearTimeout(t);
                reject(new Error('aborted'));
              });
            }),
        },
      },
      actions: {
        'Open (400ms)': (el: any) => {
          el.drillThrough({
            area: 'data',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
            kind: 'value',
          });
        },
        'Open another (aborts)': (el: any) => {
          el.drillThrough({
            area: 'data',
            rowPath: ['South'],
            colPath: [],
            measure: 'revenue',
            kind: 'value',
          });
        },
        'Timeout 100ms': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            requestTimeoutMs: 100,
          };
        },
        'Failing provider': (el: any) => {
          el.drillThroughOptions = {
            ...el.drillThroughOptions,
            dataProvider: () => Promise.reject(new Error('offline')),
          };
        },
      },
      events: ['war-drill-through-loaded', 'war-drill-through-error'],
      state: (el) => el.drillThroughOptions.requestTimeoutMs + 'ms timeout',
    },
  ],
  'PIVO-A07-F20': [
    'Drill Path Breadcrumbs and Focus-Into Member',
    "Choosing 'Focus into' on Germany from the context menu shows only Germany and its descendants, and the breadcrumb reads 'All Regions > Europe > Germany'. Clicking 'Europe' in the breadcrumb widens the focus to Europe. Alt+Up moves up one breadcrumb level.",
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
        breadcrumb: { visible: true },
        drillDown: { enabled: true, focusMode: true },
      },
      actions: {
        'Focus North': (el: any) => {
          el.focusMember(['North']);
        },
        'Focus North / Books': (el: any) => {
          el.focusMember(['North', 'Books']);
        },
        'Clear focus': (el: any) => {
          el.clearFocus();
        },
        'Keep grand total': (el: any) => {
          el.drillDown = { ...el.drillDown, focusOriginalContext: true };
        },
      },
      events: ['war-focus-change'],
      state: (el) => JSON.stringify(el.getFocusPath()),
    },
  ],
  'PIVO-A07-F21': [
    'Interaction State Persistence and Restore',
    'After expanding Europe, pinning a brand and selecting cells, Save captures the JSON. Reset collapses everything. Restore reproduces the expansion, pins, focus and selection exactly. With urlHash enabled, the simulated address field updates as the user interacts.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['units'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Expand North': (el: any) => {
          el.expandMember('rows', ['North']);
        },
        'Save state': (el: any) => {
          (window as any).__ist = JSON.stringify(el.getInteractionState());
        },
        'Collapse all': (el: any) => {
          el.collapseAll();
        },
        'Restore state': (el: any) => {
          el.setInteractionState(JSON.parse((window as any).__ist ?? '{}'));
        },
        'Restore with a missing member': (el: any) => {
          el.setInteractionState({
            version: 1,
            expandedRows: [['Nowhere']],
            collapsedRows: [],
            expandedColumns: [],
            collapsedColumns: [],
            pinned: [],
            focusPath: [],
          });
        },
      },
      events: ['war-interaction-state-change'],
      state: (el) => JSON.stringify(el.getInteractionState().expandedRows),
    },
  ],
};
