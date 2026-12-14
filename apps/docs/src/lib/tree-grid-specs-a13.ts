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

export const treeSpecsA13: Record<string, TreeSpec> = {
  'TREE-A13-F01': [
    'Uncontrolled Default State',
    "After mount, the user can expand, collapse and select freely, and the grid keeps that state internally. Changing a default* control has no effect until 'Remount grid' is pressed, which shows that defaults apply only at mount. The log shows events with the new values.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandedKeys: [],
        defaultSelectedKeys: [],
        selectionMode: 'multiple',
      },
      actions: {
        'Set defaults after mount': (el) => {
          el.defaultExpandedKeys = [el.getRootNodes()[1].id];
        },
        'Toggle first': (el) => {
          el.toggleRow(el.getRootNodes()[0].id);
        },
        'Select first': (el) => {
          el.selectRows([el.getRootNodes()[0].id]);
        },
        'Read state': (el) => {
          el.dataset.out = JSON.stringify(el.getExpansionState().expanded);
        },
      },
      events: ['war-expansion-state-change'],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A13-F02': [
    'Controlled Expansion and Selection',
    "With control on and 'ignore changes' set, clicking a twisty fires the event but the row does not expand. Editing the JSON panel updates the tree immediately. Switching between controlled and uncontrolled mode at runtime logs a dev warning.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        expandedKeys: [],
        selectedKeys: [],
        selectionMode: 'multiple',
        onExpandedChange: (d) => {
          document.querySelector('war-tree-grid').dataset.last = JSON.stringify(
            d.nextKeys,
          );
        },
      },
      actions: {
        'Apply what the handler reports': (el) => {
          el.expandedKeys = JSON.parse(el.dataset.last || '[]');
        },
        'Expand first via prop': (el) => {
          el.expandedKeys = [el.getRootNodes()[0].id];
        },
        'Select first via prop': (el) => {
          el.selectedKeys = [el.getRootNodes()[0].id];
        },
        'Switch to uncontrolled': (el) => {
          el.expandedKeys = undefined;
        },
      },
      events: ['war-expansion-state-change'],
      state: (el) =>
        JSON.stringify({
          expanded: el.getExpansionState().expanded,
          last: el.dataset.last,
        }),
    },
  ],
  'TREE-A13-F03': [
    'Imperative API Handle and Expansion Methods',
    "Each button changes the expansion immediately. expandPath opens every ancestor of the target and returns a promise that resolves once the rows are rendered. In controlled mode the methods route through onExpandedChange with source='api'.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        apiRef: { current: null },
      },
      actions: {
        'expandToLevel(1)': (el) => {
          el.api.expandToLevel(1);
        },
        'expandToLevel(2)': (el) => {
          el.api.expandToLevel(2);
        },
        'expandNode first': (el) => {
          el.api.expandNode(el.getRootNodes()[0].id);
        },
        'toggleNode first': (el) => {
          el.api.toggleNode(el.getRootNodes()[0].id);
        },
        expandAll: (el) => {
          el.api.expandAll();
        },
        collapseAll: (el) => {
          el.api.collapseAll();
        },
        expandPath: (el) => {
          const r = el.getRootNodes()[0];
          el.dataset.out = String(el.api.expandPath([r.id, r.children[0].id]));
        },
      },
      events: ['war-expansion-state-change'],
      state: (el) =>
        JSON.stringify({
          expanded: el.getExpansionState().expanded.length,
          out: el.dataset.out,
        }),
    },
  ],
  'TREE-A13-F04': [
    'Imperative Selection API',
    "Buttons change the checkboxes and the readout. With cascade on, selecting a parent selects all its descendants and parents show an indeterminate state. 'Select filtered only' affects only rows that are currently visible.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        selectionMode: 'multiple',
        selectionCascade: true,
        checkboxSelection: true,
      },
      actions: {
        'selectNode first': (el) => {
          el.api.selectNode(el.getRootNodes()[0].id);
        },
        'selectNodes two': (el) => {
          el.api.selectNodes(
            el
              .getRootNodes()
              .slice(0, 2)
              .map((n) => n.id),
          );
        },
        selectAll: (el) => {
          el.api.selectAll();
        },
        deselectAll: (el) => {
          el.api.deselectAll();
        },
        selectRange: (el) => {
          const k = el.getRows().map((r) => r.key);
          el.api.selectRange(k[0], k[3]);
        },
        'isSelected first': (el) => {
          el.dataset.out = String(el.api.isSelected(el.getRootNodes()[0].id));
        },
      },
      events: ['war-selection-changed'],
      state: (el) =>
        JSON.stringify({ keys: el.api.getSelectedKeys(), out: el.dataset.out }),
    },
  ],
  'TREE-A13-F05': [
    'Node Lookup and Traversal API',
    'The inspector shows node properties, and the breadcrumb updates. Traversal highlights the matched rows and reports a count. getNode on a missing key returns null.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'getNode first': (el) => {
          el.dataset.out = JSON.stringify(
            el.api.getNode(el.getRootNodes()[0].id),
          );
        },
        'getAncestors deep': (el) => {
          let n = el.getRootNodes()[0];
          while (n.children.length) n = n.children[0];
          el.dataset.out = JSON.stringify(
            el.api.getAncestors(n.id).map((a) => a.key),
          );
        },
        'forEachNode count': (el) => {
          let c = 0;
          el.api.forEachNode(() => c++);
          el.dataset.out = String(c);
        },
        'forEachVisibleNode count': (el) => {
          let c = 0;
          el.api.forEachVisibleNode(() => c++);
          el.dataset.out = String(c);
        },
        'findNodes leaves': (el) => {
          el.dataset.out = String(el.api.findNodes((n) => n.isLeaf).length);
        },
        'Expand first': (el) => {
          el.api.expandNode(el.getRootNodes()[0].id);
        },
      },
      events: [],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A13-F06': [
    'Programmatic Scrolling and Focus',
    "The target row is revealed at the chosen alignment and briefly highlighted. Hidden targets are revealed only when 'expand ancestors' is on; otherwise the promise resolves false.",
    {
      data: treeGenerate(60, 2),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        viewportRows: 12,
      },
      actions: {
        'scrollToNode last': (el) => {
          const r = el.getRows();
          el.api.scrollToNode(r[r.length - 1].key, { align: 'end' });
        },
        'scrollToIndex 0': (el) => {
          el.api.scrollToIndex(0);
        },
        focusNode: (el) => {
          el.api.focusNode(el.getRows()[2].key);
        },
        'scrollToColumn id': (el) => {
          el.api.scrollToColumn('id');
        },
        'Scroll position': (el) => {
          el.dataset.out = JSON.stringify(el.api.getScrollPosition());
        },
        'Reduced motion': (el) => {
          el.motion = 'reduce';
        },
      },
      events: ['war-node-scrolled-into-view'],
      state: (el) =>
        JSON.stringify({
          out: el.dataset.out,
          focused: el.api.getFocusedNode() && el.api.getFocusedNode().key,
        }),
    },
  ],
  'TREE-A13-F07': [
    'Programmatic Cell Editing API',
    "'Add child & edit' expands the parent, scrolls to the new row, and opens the editor with focus inside it. Commit fires onEditCommit with the old and new values. Cancel restores the old value.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        editMode: 'cell',
        columns: [{ field: 'name', editable: true }, { field: 'id' }],
      },
      actions: {
        'startEdit first': (el) => {
          el.api.startEdit(el.getRootNodes()[0].id, 'name');
        },
        'startEdit non-editable': (el) => {
          el.dataset.out = String(
            el.api.startEdit(el.getRootNodes()[0].id, 'id'),
          );
        },
        stopEdit: (el) => {
          el.api.stopEdit().then((ok) => {
            el.dataset.out = String(ok);
          });
        },
        cancelEdit: (el) => {
          el.api.cancelEdit();
        },
        'Cancel on switch': (el) => {
          el.editSwitchBehavior = 'cancel';
        },
        'Editing cell': (el) => {
          el.dataset.out = JSON.stringify(el.api.getEditingCell());
        },
      },
      events: ['war-edit-start', 'war-edit-commit', 'war-edit-cancel'],
      state: (el) =>
        JSON.stringify({
          editing: el.api.getEditingCell(),
          out: el.dataset.out,
        }),
    },
  ],
  'TREE-A13-F08': [
    'Refresh and Data Invalidation API',
    'Changed cells flash when the feed is on. reloadChildren shows a loading row, then fetches and re-renders that folder only. setRowData preserves expansion and selection by key when the toggle is on.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        selectionMode: 'multiple',
      },
      actions: {
        refreshCells: (el) => {
          el.api.refreshCells({ keys: [el.getRootNodes()[0].id] });
        },
        refreshRows: (el) => {
          el.api.refreshRows([el.getRootNodes()[0].id]);
        },
        redraw: (el) => {
          el.api.redraw();
        },
        reapplyModels: (el) => {
          el.api.reapplyModels();
        },
        applyTransaction: (el) => {
          el.dataset.out = JSON.stringify(
            el.api.applyTransaction({
              add: [{ id: 'n' + Date.now(), name: 'New' }],
            }),
          );
        },
        'setRowData preserveState': (el) => {
          el.api.setRowData(el.data.slice(0, 5), { preserveState: true });
        },
      },
      events: [],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A13-F09': [
    'Typed Event Catalogue with Live Event Log',
    "Interactions append entries showing the event name, source and payload. The documented ordering (for example focusChange before selectionChange on click) is visible. 'once' unsubscribes after the first event fires.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        onAnyEvent: (e) => {
          const log = document.querySelector('war-tree-grid');
          if (log) log.dataset.last = e.type;
        },
      },
      actions: {
        'Expand first': (el) => {
          el.api.expandNode(el.getRootNodes()[0].id);
        },
        'Select first': (el) => {
          el.selectRows([el.getRootNodes()[0].id]);
        },
        'Listen once': (el) => {
          el.api.once('row-collapse', (e) => {
            el.dataset.out = e.type + ' ' + e.source;
          });
        },
        'Collapse all': (el) => {
          el.api.collapseAll();
        },
        'Event log size': (el) => {
          el.dataset.out = String(el.api.getEventLog().length);
        },
        'Catalogue size': (el) => {
          el.dataset.out = String(el.api.getEventCatalogue().length);
        },
      },
      events: ['war-row-expand', 'war-row-collapse'],
      state: (el) =>
        JSON.stringify({ last: el.dataset.last, out: el.dataset.out }),
    },
  ],
  'TREE-A13-F10': [
    'Cancellable Before-Events',
    'Locked rows cannot be selected, and the reason is shown as a tooltip. A collapse waits on the dialog: confirming collapses and cancelling leaves the row open. A vetoed sort leaves the header indicator unchanged.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
        guardTimeoutMs: 2000,
        onBeforeExpand: (e) => {
          e.waitUntil(
            new Promise((resolve) => setTimeout(() => resolve(true), 400)),
          );
        },
      },
      actions: {
        'Expand first (deferred)': (el) => {
          el.api.expandNode(el.getRootNodes()[0].id);
        },
        'Expand silently': (el) => {
          el.api.expandNode(el.getRootNodes()[1].id, { silent: true });
        },
        'Block expand': (el) => {
          el.onBeforeExpand = (e) => e.preventDefault();
        },
        'Allow expand': (el) => {
          el.onBeforeExpand = undefined;
        },
        'Block sort': (el) => {
          el.onBeforeSortChange = (e) => e.preventDefault();
        },
      },
      events: ['war-before-row-expand', 'war-row-expand'],
      state: (el) =>
        JSON.stringify({ expanded: el.getExpansionState().expanded }),
    },
  ],
  'TREE-A13-F11': [
    'Context Menu',
    'The menu items differ by node type. Shift+F10 or the Menu key opens the menu at the focused cell. Actions receive the node and column. Escape closes the menu and returns focus.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        contextMenu: { items: ['expandSubtree', 'collapseSubtree', 'copy'] },
        getContextMenuItems: (c) =>
          c.node.children?.length
            ? ['expandSubtree', { id: 'new', label: 'New file' }, 'copy']
            : [{ id: 'open', label: 'Open' }],
        suppressBrowserContextMenu: true,
      },
      actions: {
        'Open menu on focused row via API': (el) => {
          el.api.showContextMenu(
            el.api.getFocusedNode()?.key ?? el.getRootNodes()[0].id,
          );
        },
        'Close menu': (el) => {
          el.api.hideContextMenu();
        },
        'Allow browser menu': (el) => {
          el.suppressBrowserContextMenu = false;
        },
      },
      events: ['war-context-menu-open', 'war-context-menu-close'],
      state: (el) => JSON.stringify({ open: el.api.isContextMenuOpen() }),
    },
  ],
  'TREE-A13-F12': [
    'Configurable Toolbar',
    "Items call the matching API methods. When narrow, items move into an overflow 'More' menu. Toggle buttons reflect state, for example a pressed density button.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        toolbar: {
          position: 'top',
          items: [
            'quickFilter',
            'expandAll',
            'collapseAll',
            'density',
            'export',
          ],
        },
      },
      actions: {
        'Toolbar at bottom': (el) => {
          el.toolbar = { ...el.toolbar, position: 'bottom' };
        },
        'Narrow overflow': (el) => {
          el.toolbar = { ...el.toolbar, overflow: { maxVisible: 2 } };
        },
        'Add custom item': (el) => {
          el.toolbar = {
            ...el.toolbar,
            items: [
              ...el.toolbar.items,
              { id: 'mine', render: () => 'New folder' },
            ],
          };
        },
      },
      events: ['war-command-executed'],
      state: (el) =>
        JSON.stringify({ items: el.toolbarUi.items().map((i) => i.id) }),
    },
  ],
  'TREE-A13-F13': [
    'Column Menu',
    "The menu opens below the header. Pin, hide and sort take effect immediately and fire the corresponding events. 'Choose columns' shows a checklist. 'Reset columns' restores the initial column state.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        columnMenu: { allowHideTree: false },
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'code', header: 'Code' },
          { field: 'qty', header: 'Qty' },
        ],
      },
      actions: {
        'Open menu on Code': (el) => {
          el.api.showColumnMenu('code');
        },
        'Close menu': (el) => {
          el.api.hideColumnMenu();
        },
        'Add custom item': (el) => {
          el.getColumnMenuItems = (c) => [
            'sortAsc',
            'pinLeft',
            { id: 'copy', label: 'Copy column' },
          ];
        },
        'Reset columns': (el) => {
          el.resetColumnState();
        },
      },
      events: ['war-column-menu-open', 'war-column-menu-close'],
      state: (el) => JSON.stringify({ open: el.menu.isOpen }),
    },
  ],
  'TREE-A13-F14': [
    'Status Bar with Aggregation Panels',
    'Panels update when the filter, selection or data changes. Sum and average are computed over the selected leaf rows and formatted using the column formatter.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        statusBar: {
          panels: [
            'total',
            'visible',
            'filtered',
            'selected',
            'sum',
            'avg',
            'loading',
          ],
          aggregateColumn: 'qty',
          debounceMs: 50,
        },
        selectionMode: 'multiple',
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'qty', header: 'Qty', type: 'number' },
        ],
      },
      actions: {
        'Select all': (el) => {
          el.api.selectAll();
        },
        'Clear selection': (el) => {
          el.api.deselectAll();
        },
        'Only counts': (el) => {
          el.statusBar = {
            ...el.statusBar,
            panels: ['total', 'visible', 'selected'],
          };
        },
        'Add custom panel': (el) => {
          el.statusBar = {
            ...el.statusBar,
            panels: [
              ...el.statusBar.panels,
              {
                id: 'mine',
                label: 'Custom',
                align: 'end',
                render: () => 'hello',
              },
            ],
          };
        },
      },
      events: ['war-selection-changed'],
      state: (el) =>
        JSON.stringify({ selected: el.api.getStatusPanel('selected')?.value }),
    },
  ],
  'TREE-A13-F15': [
    'Command Registry and Keyboard Shortcuts',
    'Toggling read-only disables the command in the menu, the toolbar and the shortcut at the same time. Remapping the shortcut updates the menu hints immediately. Conflicting shortcuts trigger a dev warning.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        commands: [
          {
            id: 'file.rename',
            label: 'Rename',
            shortcut: 'F2',
            run: (c) => c.key,
            isEnabled: (c) => c.key !== 'b',
          },
          {
            id: 'file.open',
            label: 'Open',
            shortcut: 'Mod+O',
            run: () => 'open',
          },
        ],
        toolbar: {
          items: [
            { id: 'rename', label: 'Rename', command: 'file.rename' },
            { id: 'open', label: 'Open', command: 'file.open' },
          ],
        },
        contextMenu: true,
        getContextMenuItems: () => [
          { id: 'r', command: 'file.rename' },
          { id: 'o', command: 'file.open' },
        ],
      },
      actions: {
        'Execute rename via API': (el) => {
          el.api.executeCommand('file.rename', {
            key: el.getRootNodes()[0].id,
          });
        },
        'Remap rename to F3': (el) => {
          el.commandRegistry.setShortcut('file.rename', 'F3');
        },
        'Unregister open': (el) => {
          el.api.unregisterCommand('file.open');
        },
      },
      events: ['war-command-executed'],
      state: (el) =>
        JSON.stringify({
          commands: el.commandRegistry.list().map((c) => c.id),
        }),
    },
  ],
  'TREE-A13-F16': [
    'Get and Set Full Grid State',
    'Capturing a view stores the JSON. Applying a view restores exactly the chosen slices, while unchecked slices remain untouched. onStateChange fires once per setState call.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        initialState: undefined,
        stateSlices: [
          'expansion',
          'selection',
          'columns',
          'sort',
          'filter',
          'scroll',
        ],
        selectionMode: 'multiple',
      },
      actions: {
        'Capture current view': (el) => {
          window.__view = JSON.stringify(el.api.getState());
        },
        'Apply captured view': (el) => {
          if (window.__view) el.api.setState(JSON.parse(window.__view));
        },
        'Apply expansion only': (el) => {
          if (window.__view)
            el.api.setState(JSON.parse(window.__view), {
              slices: ['expansion'],
            });
        },
      },
      events: ['war-state-change'],
      state: (el) => JSON.stringify(el.api.getState(['expansion'])),
    },
  ],
  'TREE-A13-F17': [
    'Persist State to Storage Adapters',
    'Changes are written after the debounce. Remounting restores the state. With the migration toggle on, the stored v1 payload is passed through migrate, and the renamed column keeps its width.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        persistence: {
          key: 'demo-grid',
          storage: 'memory',
          debounceMs: 100,
          slices: ['expansion', 'columns', 'sort'],
          version: 2,
          migrate: (state) => state,
        },
      },
      actions: {
        'Clear persisted state': (el) => {
          el.api.clearPersistedState();
        },
        'Switch to session storage': (el) => {
          el.persistence = { ...el.persistence, storage: 'session' };
        },
        'Flush now': (el) => {
          el.viewState.flushPersist();
        },
      },
      events: ['war-state-restored', 'war-state-persist-error'],
      state: (el) => JSON.stringify({ key: el.persistence.key }),
    },
  ],
  'TREE-A13-F18': [
    'Batch Updates and Transactional State Changes',
    'Without batching, the counters jump by dozens. With batching, the run produces 1 render and one event per slice. With the injected error and rollback on, the state returns to the pre-batch snapshot.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
        selectionMode: 'multiple',
      },
      actions: {
        'Run batched 6-step script': (el) => {
          el.api.batch(() => {
            for (const n of el.getRootNodes()) {
              el.api.expandNode(n.id);
              el.api.selectNode(n.id);
            }
          });
        },
        'Run unbatched script': (el) => {
          for (const n of el.getRootNodes()) {
            el.api.expandNode(n.id);
            el.api.selectNode(n.id);
          }
        },
        'Batch with error and rollback': (el) => {
          try {
            el.api.batch(
              () => {
                el.api.collapseAll();
                throw new Error('injected');
              },
              { rollbackOnError: true },
            );
          } catch (e) {}
        },
      },
      events: ['war-expansion-state-change', 'war-selection-changed'],
      state: (el) =>
        JSON.stringify({
          log: el.api
            .getEventLog()
            .slice(-5)
            .map((e) => e.type + ':' + (e.batchId ?? '-')),
        }),
    },
  ],
  'TREE-A13-F19': [
    'Plugin System',
    'Installing the plugin adds a menu item, a toolbar button, a status panel and a state slice. Uninstalling removes all of them and leaves no listeners. A missing dependency produces a clear error, and the grid keeps running.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        toolbar: { items: [] },
        statusBar: { panels: [] },
        contextMenu: true,
        plugins: [],
      },
      actions: {
        'Install Bookmarks plugin': (el) => {
          el.api.installPlugin({
            name: 'bookmarks',
            version: '1.0.0',
            install: (c) => {
              c.registerToolbarItem({ id: 'bm', label: 'Bookmark' });
              c.registerStatusPanel({
                id: 'bmp',
                label: 'Marked',
                render: () => '0',
              });
            },
          });
        },
        'Uninstall Bookmarks': (el) => {
          el.api.uninstallPlugin('bookmarks');
        },
        'Install with missing dependency': (el) => {
          el.api.installAll?.([]);
          el.pluginHost.installAll([
            {
              name: 'bad',
              version: '1.0.0',
              dependsOn: ['ghost'],
              install: () => {},
            },
          ]);
        },
      },
      events: [
        'war-plugin-installed',
        'war-plugin-uninstalled',
        'war-plugin-error',
      ],
      state: (el) => JSON.stringify({ plugins: el.pluginHost.list() }),
    },
  ],
  'TREE-A13-F20': [
    'Action Middleware Pipeline',
    'Edits on archived rows are blocked by the permission middleware and marked as blocked in the log. Reordering so that the logger runs after the permission middleware hides blocked actions from the log. Undo and redo revert and reapply edits and expansion through the pipeline.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
        actionUndo: true,
        middleware: [(a, next) => next()],
      },
      actions: {
        'Block expand': (el) => {
          el.api.use((a, next, ctx) =>
            a.type === 'expand' ? ctx.block('blocked by demo') : next(),
          );
        },
        Undo: (el) => {
          el.api.undo();
        },
        Redo: (el) => {
          el.api.redo();
        },
      },
      events: ['war-expansion-state-change'],
      state: (el) =>
        JSON.stringify({ undo: el.api.canUndo(), redo: el.api.canRedo() }),
    },
  ],
};
