import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA02: Record<string, PivotSpec> = {
  'PIVO-A02-F01': [
    'Field List Panel: Open, Close and Dock',
    'The Field list button opens the panel docked beside the grid, narrowing the grid. Closing it fires one visibility event per change. With fieldList.enabled false there is no button and showFieldList() only logs a warning. In RTL documents the end position follows the writing direction.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          mode: 'docked',
          position: 'end',
        },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        Show: (el) => (el as any).showFieldList(),
        Hide: (el) => (el as any).hideFieldList(),
      },
    },
  ],
  'PIVO-A02-F02': [
    'Drag and Drop Fields Between Layout Zones',
    'Drag a field from the tree into a zone: it takes that area and position. A field lives in one of Rows, Columns or Filters at a time. Esc cancels a drag, and a long press of 300 ms starts a drag on touch screens.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        rows: [],
        columns: [],
        values: [],
      },
    },
  ],
  'PIVO-A02-F03': [
    'Reorder Fields Within a Zone',
    'Dragging a chip to another position inside its zone reorders it. Area indexes stay contiguous from 0, the row header hierarchy follows the order, and fieldReorder reports the field, old index and new index.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        rows: ['region', 'category', 'customerId'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Move customerId first': (el) =>
          (el as any).moveField('customerId', 'rows', 0),
      },
    },
  ],
  'PIVO-A02-F04': [
    'Searchable Field Tree',
    'Typing in the search box filters the tree after the debounce. Matching is case and diacritic insensitive, parent folders of hits open automatically, and clearing the search restores the previous open and closed folders.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          search: { debounceMs: 150 },
          expandFoldersByDefault: false,
        },
        fields: [
          { name: 'revenue', displayFolder: 'Money' },
          { name: 'cost', displayFolder: 'Money' },
          { name: 'units', displayFolder: 'Volume' },
        ],
        rows: [],
        columns: [],
        values: [],
      },
    },
  ],
  'PIVO-A02-F05': [
    'Display Folders',
    'A field with displayFolder "Money\\\\Net" appears under nested folders. Equal paths merge, folders have no checkbox, and folderToggle reports the path and state.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          expandFoldersByDefault: true,
        },
        fields: [
          { name: 'revenue', displayFolder: 'Money' },
          { name: 'cost', displayFolder: 'Money\\Net' },
          { name: 'units', displayFolder: 'Volume' },
        ],
        rows: [],
        columns: [],
        values: [],
      },
    },
  ],
  'PIVO-A02-F06': [
    'Rename Field Captions',
    'Double click a chip to edit its caption. The new caption shows in the tree, zones and grouping bar. fieldCaptionChanging can cancel the edit, captions are always plain text, and resetCaption restores the default.',
    {
      props: {
        fieldList: { enabled: true, visible: true, allowCaptionEdit: true },
        groupingBar: { enabled: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Rename region': (el) =>
          (el as any).setFieldCaption('region', 'Sales <b>area</b>'),
        Reset: (el) => (el as any).resetCaption('region'),
      },
    },
  ],
  'PIVO-A02-F07': [
    'Deferred vs Immediate Layout Updates',
    'In deferred mode the pivot is not recomputed until Update is pressed. The panel shows the staged layout, pending state is reported, and switching back to immediate with pending changes asks to apply or discard them.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          updateMode: 'deferred',
          showUpdateModeToggle: true,
        },
        rows: [],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Stage region on rows': (el) => (el as any).moveField('region', 'rows'),
        Apply: (el) => (el as any).applyPendingLayout(),
      },
    },
  ],
  'PIVO-A02-F08': [
    'Keyboard-Operable Field Moving',
    'Focus a chip and press Enter for a move menu, or Space to grab it and move with the arrow keys. Each step is announced, forbidden areas are disabled in the menu, and focus stays on the moved field.',
    {
      props: {
        fieldList: { enabled: true, visible: true, keyboardMoveMode: 'both' },
        fields: [{ name: 'region', allowedAreas: ['rows', 'columns'] }],
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
    },
  ],
  'PIVO-A02-F09': [
    'Area Restrictions and Drop Validation',
    'A field cannot be dropped in an area it does not allow, in an area that is full, or when a fieldDropValidating listener rejects it. The same rules apply to drag, keyboard and moveField(), which returns false and warns.',
    {
      props: {
        fieldList: { enabled: true, visible: true, areaLimits: { columns: 1 } },
        fields: [
          { name: 'revenue', allowedAreas: ['values'] },
          { name: 'customerId', allowRemove: false },
        ],
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Try revenue on rows': (el) => (el as any).moveField('revenue', 'rows'),
      },
    },
  ],
  'PIVO-A02-F10': [
    'Grouping Bar on the Grid',
    'Chips above the grid mirror the layout in areaIndex order. Hidden areas keep their fields, bar drops follow the same validation rules, and chips wrap instead of overlapping the grid.',
    {
      props: {
        groupingBar: {
          enabled: true,
          areas: ['rows', 'columns', 'values', 'filters'],
        },
        rows: ['region', 'category'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
    },
  ],
  'PIVO-A02-F11': [
    'Synchronized Field List and Grouping Bar',
    'The field list and the grouping bar are two views of one layout model. A change on either appears on both and a cross-surface drag produces the same event payload.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        groupingBar: { enabled: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Move category to columns': (el) =>
          (el as any).moveField('category', 'columns'),
      },
    },
  ],
  'PIVO-A02-F12': [
    'Filter Zone with Member Selection',
    'The filter button on a chip opens a virtualised member list with search. Select all applies to the searched subset, exclude filters keep members that arrive later, and a filter stays when its field moves.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        groupingBar: { enabled: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Filter region': (el) => (el as any).openFieldFilter('region'),
      },
    },
  ],
  'PIVO-A02-F13': [
    'Value Field Settings from the Configurator',
    'The gear on a value chip opens a dialog with the allowed summary types and a caption. Duplicate value fields get unique ids, and the automatic caption follows the summary type until you type a custom caption.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          summaryTypes: ['sum', 'average', 'max'],
        },
        groupingBar: { enabled: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Add second revenue': (el) =>
          (el as any).addField(
            { field: 'revenue', summaryType: 'average' },
            'values',
          ),
        Settings: (el) => (el as any).openValueFieldSettings('revenue'),
      },
    },
  ],
  'PIVO-A02-F14': [
    'Field List Layout Variants',
    'Stacked, side by side, tree only and zones only variants share one state. The zones only variant with an empty layout shows a hint, and the splitter resizes with the arrow keys.',
    {
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          resizable: true,
          width: 300,
        },
        rows: ['region'],
        columns: [],
        values: [],
      },
      actions: {
        'Tree only': (el) =>
          (el.fieldList = { enabled: true, visible: true, layout: 'treeOnly' }),
        'Zones only': (el) =>
          (el.fieldList = {
            enabled: true,
            visible: true,
            layout: 'zonesOnly',
            resizable: true,
          }),
        Stacked: (el) =>
          (el.fieldList = { enabled: true, visible: true, layout: 'stacked' }),
      },
    },
  ],
  'PIVO-A02-F15': [
    'Preset Layouts',
    'Applying a preset changes the layout in a single layoutChanged event. Unknown fields are skipped with a warning, strict mode rejects a preset that breaks the area rules, and deferred mode stages the preset.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        layoutPresets: [
          {
            name: 'By region',
            layout: {
              rows: ['region'],
              values: [{ id: 'a', field: 'revenue' }],
            },
          },
          {
            name: 'By category',
            isDefault: true,
            layout: {
              rows: ['category'],
              values: [{ id: 'b', field: 'units' }],
            },
          },
        ],
        rows: [],
        columns: [],
        values: [],
      },
      actions: {
        'By region': (el) => (el as any).applyPreset('By region'),
        'By category': (el) => (el as any).applyPreset('By category'),
      },
    },
  ],
  'PIVO-A02-F16': [
    'Programmatic Layout API',
    'getLayout() and setLayout() round trip without events, carry a schema version and return { ok, errors }. beginLayoutUpdate and endLayoutUpdate group operations into a single recalculation.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        Batch: (el) => {
          const e = el as any;
          e.beginLayoutUpdate();
          e.moveField('category', 'columns');
          e.addField({ field: 'units', summaryType: 'sum' }, 'values');
          e.endLayoutUpdate();
        },
      },
    },
  ],
  'PIVO-A02-F17': [
    'Cancelable Layout Change Events',
    'layoutChanging fires before every change with the source, old layout and new layout. preventDefault cancels it, waitUntil holds it until a promise settles and a rejection cancels it.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Move (held 1s)': (el) => {
          el.addEventListener(
            'war-layout-changing',
            (e) =>
              (e as any).waitUntil(new Promise((r) => setTimeout(r, 1000))),
            { once: true },
          );
          (el as any).moveField('category', 'columns');
        },
      },
    },
  ],
  'PIVO-A02-F18': [
    'Undo and Redo for Layout Changes',
    'Undo and redo walk the applied layouts (pending changes are not recorded), pass through layoutChanging with source undo, drop the oldest entries beyond the limit and disable the buttons when unavailable.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        layoutHistory: { enabled: true, limit: 20 },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Add column': (el) => (el as any).moveField('category', 'columns'),
        Undo: (el) => (el as any).undoLayout(),
        Redo: (el) => (el as any).redoLayout(),
      },
    },
  ],
  'PIVO-A02-F19': [
    'User Layout Persistence',
    'Applied layouts are saved after a debounce through a pluggable adapter (localStorage by default, never the network). A stored layout with another schema version is migrated or discarded with a warning, and async adapters show a loading state.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        layoutPersistence: {
          enabled: true,
          key: 'docs-pivot-layout',
          debounceMs: 300,
        },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Clear saved layout': (el) => void (el as any).clearPersistedLayout(),
      },
    },
  ],
  'PIVO-A02-F20': [
    'Screen Reader Layout Announcements and Summary',
    'Layout changes are announced through a polite live region, throttled so batches give one summary. describeLayout() returns the announced text, every string comes from localisation keys, and Alt+L announces the summary on demand.',
    {
      props: {
        fieldList: { enabled: true, visible: true },
        a11y: { announceLayoutChanges: 'verbose' },
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue' }],
      },
      actions: {
        'Describe layout': (el) =>
          el.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'l', altKey: true }),
          ),
      },
    },
  ],
  'PIVO-A02-F21': [
    'Large Field Set Performance',
    'The tree is windowed: only the visible rows are in the DOM whatever the field count, aria-setsize and aria-posinset stay correct, search stays fast, and lazy folders load their fields from fieldsProvider on first expand.',
    {
      data: [
        Object.fromEntries(
          Array.from({ length: 3000 }, (_, i) => ['field' + i, i]),
        ),
      ],
      props: {
        fieldList: {
          enabled: true,
          visible: true,
          virtualization: true,
          itemHeight: 28,
        },
        rows: [],
        columns: [],
        values: [],
      },
    },
  ],
};
