import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA11: Record<string, PivotSpec> = {
  'PIVO-A11-F01': [
    'Grid vs. Treegrid Role and Structural ARIA',
    'With ariaRole auto the table is a treegrid when two or more row fields exist and a grid otherwise. The snapshot shows the root role, label, aria-rowcount, aria-colcount and the rendered row window. Rows carry 1-based aria-rowindex and cells carry aria-colindex.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Role: grid': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'grid' };
        },
        'Role: treegrid': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'treegrid' };
        },
        'Role: auto': (el: any) => {
          el.a11y = { ...el.a11y, ariaRole: 'auto' };
        },
        'One row field': (el: any) => {
          el.rows = ['region'];
        },
        'Two row fields': (el: any) => {
          el.rows = ['region', 'category'];
        },
      },
      state: (el: any) => JSON.stringify(el.getAriaSnapshot()),
    },
  ],
  'PIVO-A11-F02': [
    'Row and Column Header Associations',
    'Column headers are columnheader cells with aria-colspan equal to their span; row members are rowheader cells. Pick a data cell to see the resolved row and column header list that a screen reader announces.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Headers of cell (3,3)': (el: any) => {
          (window as any).__h = el.getCellHeaders(3, 3);
        },
        'Compact layout': (el: any) => {
          el.layoutForm = 'compact';
        },
        'Tabular layout': (el: any) => {
          el.layoutForm = 'tabular';
        },
      },
      state: (el: any) => JSON.stringify(el.getCellHeaders(3, 3)),
    },
  ],
  'PIVO-A11-F03': [
    'Hierarchy Semantics: Level, Expanded, Setsize, Posinset',
    'Treegrid rows expose aria-level, aria-setsize, aria-posinset and aria-expanded (only on rows with children). Subtotal rows are the last sibling at the child level and the grand total is level 1. The state line lists the first rows.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Expand all': (el: any) => el.expandAll(),
        'Collapse all': (el: any) => el.collapseAll(),
      },
      state: (el: any) =>
        [...el.shadowRoot.querySelectorAll('tbody tr[data-li]')]
          .slice(0, 6)
          .map((r: Element) =>
            ['aria-level', 'aria-posinset', 'aria-setsize', 'aria-expanded']
              .map((a) => r.getAttribute(a) ?? '-')
              .join('/'),
          )
          .join(' '),
    },
  ],
  'PIVO-A11-F04': [
    'Roving Focus and Arrow-Key Navigation',
    'Exactly one cell has tabindex 0. Arrow keys move the focus one logical cell without wrapping, Tab leaves the grid, and focusCell(row, col) jumps to a cell. The cell-focus event reports the coordinates and the resolved headers.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', restoreFocusOnReturn: true },
      },
      actions: {
        'focusCell(3, 2)': (el: any) => el.focusCellA11y(3, 2),
        'Headers off': (el: any) => {
          el.a11y = { ...el.a11y, navigableHeaders: false };
        },
        'Headers on': (el: any) => {
          el.a11y = { ...el.a11y, navigableHeaders: true };
        },
      },
      events: ['war-cell-focus'],
      state: (el: any) => JSON.stringify(el.getFocusedCell() ?? null),
    },
  ],
  'PIVO-A11-F05': [
    'Home, End, Ctrl+Home, Ctrl+End, PageUp and PageDown',
    'Home and End go to the first and last cell of the row, Ctrl+Home and Ctrl+End to the grid corners, PageDown and PageUp move by the visible rows (viewport mode) or by pageSize (fixed mode). The target is scrolled into view below the sticky headers.',
    {
      props: {
        rows: ['region', 'category'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', pageSizeMode: 'fixed', pageSize: 4 },
      },
      actions: {
        'Viewport pages': (el: any) => {
          el.a11y = { ...el.a11y, pageSizeMode: 'viewport' };
        },
        'Fixed pages of 4': (el: any) => {
          el.a11y = { ...el.a11y, pageSizeMode: 'fixed', pageSize: 4 };
        },
        'scrollCellIntoView(10, 1)': (el: any) => el.scrollCellIntoView(10, 1),
      },
      state: (el: any) => JSON.stringify(el.getFocusedCell() ?? null),
    },
  ],
  'PIVO-A11-F06': [
    'Keyboard Expand and Collapse',
    'On a row header, Right expands (or enters the first child), Left collapses (or goes to the parent), Enter toggles and * expands all siblings. Data cells keep normal arrow navigation. expandOnKeys can be limited to Enter.',
    {
      props: {
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Collapse all': (el: any) => el.collapseAll(),
        'Expand all': (el: any) => el.expandAll(),
        'Enter-only keys': (el: any) => {
          el.a11y = { ...el.a11y, expandOnKeys: 'enter-only' };
        },
        'APG keys': (el: any) => {
          el.a11y = { ...el.a11y, expandOnKeys: 'apg' };
        },
      },
      events: ['war-member-expand', 'war-member-collapse'],
      state: (el: any) => JSON.stringify(el.getFocusedCell() ?? null),
    },
  ],
  'PIVO-A11-F07': [
    'Visible, Unobscured Focus Indicator',
    'Every focused header and cell draws an outline ring inside its bounds, using --war-focus-ring-color, --war-focus-ring-width and --war-focus-ring-offset. focusRingMode always also shows it for pointer focus. Scrolling reveals a focused cell below the sticky headers (scroll padding).',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', focusRingMode: 'keyboard' },
      },
      actions: {
        'Ring: always': (el: any) => {
          el.a11y = { ...el.a11y, focusRingMode: 'always' };
        },
        'Ring: keyboard': (el: any) => {
          el.a11y = { ...el.a11y, focusRingMode: 'keyboard' };
        },
        'Wide ring': (el: any) => {
          el.style.setProperty('--war-focus-ring-width', '4px');
        },
        'Focus (6, 1)': (el: any) => el.focusCellA11y(6, 1),
      },

      state: (el: any) =>
        String(el.hasAttribute('data-focus-always')) +
        ' ' +
        JSON.stringify(el.getFocusedCell() ?? null),
    },
  ],
  'PIVO-A11-F08': [
    'Configurable Cell Accessible Names',
    'cellAriaVerbosity changes the computed name of every value cell: minimal is the formatted value, standard spells the full value, detailed adds measure and aggregation. emptyCellText and errorCellText name empty and error cells, and cellAriaLabel overrides the name verbatim.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', cellAriaVerbosity: 'standard' },
      },
      actions: {
        Minimal: (el: any) => {
          el.a11y = { ...el.a11y, cellAriaVerbosity: 'minimal' };
        },
        Standard: (el: any) => {
          el.a11y = { ...el.a11y, cellAriaVerbosity: 'standard' };
        },
        Detailed: (el: any) => {
          el.a11y = { ...el.a11y, cellAriaVerbosity: 'detailed' };
        },
        'Custom label': (el: any) => {
          el.a11y = {
            ...el.a11y,
            cellAriaLabel: (c: any) => 'Custom ' + c.formatted,
          };
        },
      },

      state: (el: any) =>
        el.shadowRoot
          .querySelector('tbody td[role=gridcell]')
          ?.getAttribute('aria-label') ?? '',
    },
  ],
  'PIVO-A11-F09': [
    'Keyboard Alternative for Moving Fields',
    'Open the field list and move a chip with its menu (Enter) or keyboard pick-up (Space, arrows, Space to drop, Escape to cancel). Each step is announced and focus returns to the moved chip. moveField(id, area, index) is the API equivalent of every drag.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: { enabled: true },
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Open field list': (el: any) => el.showFieldList(),
        'moveField(category, rows)': (el: any) =>
          el.moveField('category', 'rows'),
      },
      events: ['war-field-drop'],
      state: (el: any) => JSON.stringify(el.getLayout().rows),
    },
  ],
  'PIVO-A11-F10': [
    'Keyboard Reordering of Fields and Members',
    'Alt+Arrow moves a focused chip one place in its area; Alt+Left/Right on a column header moves that member. reorderField and reorderMember are the API, and each move is announced as position of size.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rows: ['region', 'category'],
        fieldList: { enabled: true },
        a11y: { ariaLabel: 'Sales pivot', allowMemberReorder: true },
      },
      actions: {
        'reorderField(category, 0)': (el: any) =>
          el.reorderField('category', 0),
        'reorderMember South first': (el: any) =>
          el.reorderMember('rows', ['South'], 0),
      },
      events: ['war-field-reorder', 'war-member-reordered'],
      state: (el: any) => JSON.stringify(el.getLayout().rows),
    },
  ],
  'PIVO-A11-F11': [
    'Screen-Reader Announcements for Recalculation',
    'One polite live region exists per grid. A recalculation sets aria-busy, then announces a single summary after announceDebounceMs; errors are assertive; beforeAnnounce can edit or cancel a message. The state line mirrors the live-region text.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', announceDebounceMs: 100 },
      },
      actions: {
        'Change layout': (el: any) => {
          el.rows = ['category'];
          el.rows = ['region', 'category'];
        },
        'Announce hello': (el: any) => el.announceMessage('Hello'),
        'Reload data': (el: any) => el.setData((window as any).__d ?? []),
      },
      events: ['war-calculation-start', 'war-calculation-end'],
      state: (el: any) =>
        el.shadowRoot.querySelector('[data-a11y-live]')?.textContent ?? '',
    },
  ],
  'PIVO-A11-F12': [
    'Accessible Filtering with Announced Results',
    'openFilter opens a modal dialog named Filter plus the field, focus lands on the search box, Tab stays inside, Ctrl+A selects all, Escape closes without applying and returns focus to the chip. Applying or clearing announces the field, member count and rows; filtered chips expose Filtered.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: { enabled: true },
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Open filter': (el: any) => el.openFilter('region'),
        'Show field list': (el: any) => el.showFieldList(),
      },
      events: ['war-field-filter-changed'],
      state: (el: any) => String(!!el.shadowRoot.querySelector('.popup')),
    },
  ],
  'PIVO-A11-F13': [
    'Accessible Sorting of Pivot Axes',
    'Activating a value header with Enter (or click) cycles ascending, descending and none (or asc/desc only with sortCycle). Exactly one header carries aria-sort, the change is announced and focus stays on the header. sortBy is the API.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        headerSortEnabled: true,
        a11y: { ariaLabel: 'Sales pivot', sortCycle: 'asc-desc-none' },
      },
      actions: {
        'sortBy asc': (el: any) => el.sortBy('columns', 'revenue', 'asc'),
        'sortBy desc': (el: any) => el.sortBy('columns', 'revenue', 'desc'),
        'sortBy none': (el: any) => el.sortBy('columns', 'revenue', 'none'),
        'Cycle asc-desc': (el: any) => {
          el.a11y = { ...el.a11y, sortCycle: 'asc-desc' };
        },
      },
      events: ['war-sort-changed'],
      state: (el: any) =>
        [...el.shadowRoot.querySelectorAll('thead th[aria-sort]')]
          .map((h: Element) => h.getAttribute('aria-sort'))
          .join(','),
    },
  ],
  'PIVO-A11-F14': [
    'Forced-Colors (Windows High Contrast) Support',
    'Under forced-colors the grid uses system colors: the focus ring is an outline, selected cells use Highlight/HighlightText, totals keep a heavier weight and a border, icons use currentColor. With forcedColorsAdjust preserve-data-colors, heat-map swatches keep their colors.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Preserve data colors': (el: any) => {
          el.a11y = { ...el.a11y, forcedColorsAdjust: 'preserve-data-colors' };
        },
        Auto: (el: any) => {
          el.a11y = { ...el.a11y, forcedColorsAdjust: 'auto' };
        },
      },

      state: (el: any) => String(el.hasAttribute('data-preserve-colors')),
    },
  ],
  'PIVO-A11-F15': [
    'Color-Independent Meaning and Contrast',
    'Negative numbers carry a sign, conditional-format presets carry an icon and aria text, and auditContrast() lists every built-in or custom token pair under its threshold with the ratio. contrast-warning fires when a custom pair fails.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Audit built-ins': (el: any) => {
          (window as any).__a = el.auditContrast();
        },
        'Audit with a bad pair': (el: any) => {
          (window as any).__a = el.auditContrast([
            { id: 'rule:low-contrast', foreground: '#ff6666', background: '#ffffff' },
          ]);
        },
      },
      events: ['war-contrast-warning'],
      state: (el: any) => JSON.stringify((window as any).__a ?? []),
    },
  ],
  'PIVO-A11-F16': [
    'Resize, Text Spacing and Reflow Resilience',
    'headerWrap truncate keeps the full header text as the accessible name and title; density sets the target sizes; wrapHeaderText and autoRowHeight let rows grow with text size, and only the data grid scrolls at narrow widths.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: {
          ariaLabel: 'Sales pivot',
          headerWrap: 'truncate',
          density: 'standard',
        },
      },
      actions: {
        Wrap: (el: any) => {
          el.a11y = { ...el.a11y, headerWrap: 'wrap' };
        },
        Truncate: (el: any) => {
          el.a11y = { ...el.a11y, headerWrap: 'truncate' };
        },
        Compact: (el: any) => {
          el.a11y = { ...el.a11y, density: 'compact' };
        },
        '200% text': (el: any) => {
          el.style.fontSize = '200%';
        },
      },

      state: (el: any) => el.getAttribute('data-density') ?? '',
    },
  ],
  'PIVO-A11-F17': [
    'Context Menu and Remappable Shortcuts',
    'Shift+F10 or the ContextMenu key opens a role=menu at the focused cell (arrows, Home/End, type-ahead, Escape returns focus). getShortcuts() lists live bindings by area; single-character shortcuts are off by default and remapShortcut rejects conflicts with an announced error.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Remap help to Alt+H': (el: any) => {
          (window as any).__r = el.remapShortcut('help', 'Alt+H') ?? 'ok';
        },
        'Remap help to Ctrl+Home': (el: any) => {
          (window as any).__r = el.remapShortcut('help', 'Ctrl+Home') ?? 'ok';
        },
        'Open menu at (2, 0)': (el: any) => el.openCellMenu(2, 0),
        'Character shortcuts': (el: any) => {
          el.a11y = { ...el.a11y, enableCharacterShortcuts: true };
        },
      },
      events: ['war-shortcut-triggered', 'war-shortcut-remapped'],
      state: (el: any) =>
        String((window as any).__r ?? '') +
        ' ' +
        JSON.stringify(Object.keys(el.getShortcuts())),
    },
  ],
  'PIVO-A11-F18': [
    'Accessible Drill-Through Detail View',
    'Drill-through opens a modal dialog named with the cell context, measure and record count; Escape closes it and returns focus to the originating cell. The panel variant is a complementary region that does not trap focus.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        drillThroughOptions: { enabled: true, display: 'dialog' },
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Open dialog': (el: any) =>
          el.drillThrough({
            area: 'data',
            rowPath: ['North'],
            colPath: [],
            measure: 'revenue',
            kind: 'value',
          }),
        'Panel mode': (el: any) => {
          el.drillThroughOptions = { enabled: true, display: 'panel' };
        },
        'Dialog mode': (el: any) => {
          el.drillThroughOptions = { enabled: true, display: 'dialog' };
        },
      },
      events: ['war-drill-through-closed'],
      state: (el: any) =>
        el.shadowRoot.querySelector('.drill')?.getAttribute('role') ?? 'closed',
    },
  ],
  'PIVO-A11-F19': [
    'Target Size, Pointer Cancellation and Reduced Motion',
    'Every density keeps pointer targets at 24 px or more; actions fire on pointer up inside the target so moving off cancels; animations auto follows prefers-reduced-motion, off always disables motion. Column resize has keyboard separators.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: {
          ariaLabel: 'Sales pivot',
          density: 'compact',
          animations: 'auto',
        },
      },
      actions: {
        Compact: (el: any) => {
          el.a11y = { ...el.a11y, density: 'compact' };
        },
        Comfortable: (el: any) => {
          el.a11y = { ...el.a11y, density: 'comfortable' };
        },
        'Animations off': (el: any) => {
          el.a11y = { ...el.a11y, animations: 'off' };
        },
        'Animations on': (el: any) => {
          el.a11y = { ...el.a11y, animations: 'on' };
        },
      },

      state: (el: any) =>
        (el.getAttribute('data-density') ?? '') +
        ' reduced=' +
        el.hasAttribute('data-reduced-motion'),
    },
  ],
  'PIVO-A11-F20': [
    'Localized Accessibility Strings and RTL Mirroring',
    'Announcements and labels come from a locale bundle with ICU-style plurals; registerLocale adds bundles, a11yStrings overrides one string, lang is set when the locale differs, and direction rtl mirrors Left/Right navigation, expand/collapse and Alt+Arrow reorder.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', direction: 'auto' },
      },
      actions: {
        RTL: (el: any) => {
          el.a11y = { ...el.a11y, direction: 'rtl' };
        },
        LTR: (el: any) => {
          el.a11y = { ...el.a11y, direction: 'ltr' };
        },
        'German locale': (el: any) => {
          el.locale = 'de';
        },
        'Override a string': (el: any) => {
          el.a11y = { ...el.a11y, a11yStrings: { grandTotal: 'Everything' } };
        },
        'Announce update': (el: any) => {
          el.rows = ['category'];
          el.rows = ['region'];
        },
      },

      state: (el: any) =>
        (el.getAttribute('lang') ?? '-') +
        ' ' +
        (el.getAttribute('dir') ?? '-') +
        ' ' +
        (el.shadowRoot.querySelector('[data-a11y-live]')?.textContent ?? ''),
    },
  ],
  'PIVO-A11-F21': [
    'Axe Conformance Suite and Conformance Report',
    'runA11yAudit() runs the custom pivot rules (header association, treegrid attributes, single live region) in the browser with no network or telemetry. Inject a violation to see it detected; the conformance report lists each WCAG 2.2 A and AA criterion with evidence and test.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        'Run audit': (el: any) => {
          (window as any).__v = el.runA11yAudit();
        },
        'Inject violation': (el: any) => {
          el.shadowRoot
            .querySelectorAll('[role=rowheader]')
            .forEach((n: Element) => n.removeAttribute('role'));
        },
      },

      state: (el: any) =>
        JSON.stringify(((window as any).__v ?? []).map((v: any) => v.rule)),
    },
  ],
};
