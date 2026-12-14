import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [treeCatalog, treeFlatData, treeGenerate, treePathData];

export const treeSpecsA03: Record<string, TreeSpec> = {
  'TREE-A03-F01': [
    'Column Definitions and Built-in Column Types',
    "Changing a column's type immediately re-renders its cells with that type's alignment and formatting. Changing the locale reformats numbers and dates. The computed column shows values derived from other fields.",
    {
      data: [
        {
          id: 'a',
          name: 'Alpha',
          qty: 1234.5,
          price: 9.5,
          when: '2026-01-02',
          ok: true,
        },
        {
          id: 'b',
          name: 'Beta',
          qty: 7,
          price: 20,
          when: '2026-03-04',
          ok: false,
        },
      ],
      props: {
        columns: [
          { field: 'name' },
          { field: 'qty', type: 'number' },
          { field: 'price', type: 'currency' },
          { field: 'when', type: 'date' },
          { field: 'ok', type: 'boolean' },
        ],
      },
    },
  ],
  'TREE-A03-F02': [
    'Hierarchy (Tree) Column Designation',
    'Switching the tree column moves the indentation and toggles to the selected column. Other columns render flat. Indent and tree lines update live.',
  ],
  'TREE-A03-F03': [
    'Fixed, Flex and Auto Column Widths',
    'Resizing the container redistributes space only among flex columns, in proportion to their ratios. Fixed columns keep their width. When min widths cannot fit, a horizontal scrollbar appears.',
    {
      props: {
        layoutWidth: 700,
        columns: [
          { field: 'id', width: 160 },
          { field: 'name', flex: 1 },
          { field: 'id', id: 'other', flex: 2, maxWidth: 260 },
        ],
      },
    },
  ],
  'TREE-A03-F04': [
    'Interactive Column Resizing',
    'Dragging a divider changes the width in real time (or shows a ghost line until release). The event log shows start, resize and end with the final width. Widths stop at min and max.',
  ],
  'TREE-A03-F05': [
    'Auto-Size Columns to Content',
    "Clicking auto-size, or double-clicking a divider, makes columns fit their content. The 'visible rows' strategy is instant. 'All rows' measures the whole data set (including hidden descendants if toggled) and still completes without freezing the UI.",
  ],
  'TREE-A03-F06': [
    'Column Reordering by Drag and Keyboard',
    "Dragging a header shows a ghost and an insertion line. Dropping moves the column and its cells. Locked columns can't be dragged and can't be displaced from their spot.",
  ],
  'TREE-A03-F07': [
    'Pinning (Freezing) Columns Left and Right',
    'Horizontally scrolling moves only the center region. Pinned columns stay fixed and show a shadow at their edge. Pinning through the header menu moves the column immediately.',
    {
      props: {
        columns: [
          { field: 'name', pinned: 'left', width: 200 },
          { field: 'id', width: 600 },
          { id: 'end', field: 'id', pinned: 'right', width: 120 },
        ],
      },
    },
  ],
  'TREE-A03-F08': [
    'Multi-Level Column Groups and Headers',
    "Group headers span exactly their visible children. Hiding a child shrinks the group span. With marryChildren on, children can't be dragged out of their group.",
    {
      props: {
        columns: [
          { field: 'name' },
          {
            id: 'g',
            header: 'Identifiers',
            children: [
              { field: 'id' },
              { id: 'id2', field: 'id', header: 'Id again' },
            ],
          },
        ],
      },
    },
  ],
  'TREE-A03-F09': [
    'Column Chooser (Hide and Show Columns)',
    "Unchecking a column hides it immediately. Group checkboxes are tri-state. Name's checkbox is disabled. Reset restores the initial visibility.",
    {
      props: {
        columnChooser: { searchable: true },
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Show chooser': (el) => {
          el.showColumnChooser();
        },
      },
    },
  ],
  'TREE-A03-F10': [
    'Header Templates',
    'Custom headers render alongside the built-in sort indicator and menu button. Editing the sub-label updates the header live. Sorting still works when clicking the template text.',
  ],
  'TREE-A03-F11': [
    'Footer Rows and Footer Templates',
    'Footer values recompute instantly when the scope changes or data is filtered. Footer cells align with columns through resize, pin and scroll.',
    {
      props: {
        showFooter: true,
        columns: [{ field: 'name', aggregate: 'count' }, { field: 'id' }],
      },
    },
  ],
  'TREE-A03-F12': [
    'Custom Column Types and Cell Templates',
    'Toggling to registered types swaps plain values for pills and bars. Sorting by status uses the severity order, not alphabetical order.',
  ],
  'TREE-A03-F13': [
    'Fixed Row Height Mode',
    'Changing the height re-lays out instantly and keeps the top visible row anchored. Scroll-to-row lands exactly on the target. Overflowing text truncates.',
    { props: { rowHeight: 40 } },
  ],
  'TREE-A03-F14': [
    'Auto Row Height Mode (Content-Measured)',
    'Rows size to their content. Narrowing the column re-wraps text and grows rows without the scroll position jumping. Rows over maxRowHeight clip and become internally scrollable.',
  ],
  'TREE-A03-F15': [
    'Variable Row Height via Callback',
    'Rows render at their callback heights. Editing a level height and refreshing updates the layout while keeping the viewport anchored. Scroll-to-row stays exact.',
  ],
  'TREE-A03-F16': [
    'Density Presets (Compact, Standard, Comfortable)',
    'Switching density adjusts row height, padding, indent and toggle size at once and keeps the focused row in view. The custom preset appears when enabled.',
    {
      props: { density: 'comfortable' },
      actions: {
        Compact: (el) => {
          el.density = 'compact';
        },
        Standard: (el) => {
          el.density = 'standard';
        },
        Comfortable: (el) => {
          el.density = 'comfortable';
        },
      },
    },
  ],
  'TREE-A03-F17': [
    'Column Spanning in Body Cells',
    'Parent rows show one merged cell across the configured columns. Child rows render normally. Resizing a spanned column adjusts the merged cell width.',
  ],
  'TREE-A03-F18': [
    'Collapsible Column Groups',
    "Clicking the chevron on a group header shows or hides its 'open'-only children and updates the span. The other groups and the scroll position stay stable.",
    {
      props: {
        columns: [
          { field: 'name' },
          {
            id: 'g',
            header: 'Detail',
            collapsible: true,
            children: [
              { field: 'id', showWhen: 'open' },
              {
                id: 'sum',
                field: 'name',
                header: 'Summary',
                showWhen: 'closed',
              },
            ],
          },
        ],
      },
      actions: {
        'Toggle group': (el) => {
          el.toggleColumnGroup('g');
        },
      },
    },
  ],
  'TREE-A03-F19': [
    'Column Layout State Save and Restore',
    'Changing the layout updates the JSON panel. Restoring re-applies the layout exactly. With drift, unknown columns are ignored and new columns are appended in their default position.',
    {
      props: {
        columns: [
          { field: 'name', width: 200 },
          { field: 'id', width: 120 },
        ],
      },
      actions: {
        'Widen name': (el) => {
          el.setColumnWidth('name', 300);
        },
        'Log state': (el) => {
          console.info(JSON.stringify(el.getColumnState()));
        },
        Reset: (el) => {
          el.resetColumnState();
        },
      },
    },
  ],
  'TREE-A03-F20': [
    'Responsive Column Priorities and RTL Layout',
    'Narrowing the container hides low-priority columns one at a time and shows an indicator listing them. Switching to RTL mirrors the whole layout, including tree indent, pins and divider handles.',
    {
      props: {
        responsive: true,
        layoutWidth: 300,
        columns: [
          { field: 'name', width: 160, priority: 10 },
          { field: 'id', width: 160, priority: 1 },
        ],
      },
    },
  ],
};
