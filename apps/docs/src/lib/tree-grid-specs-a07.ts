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

export const treeSpecsA07: Record<string, TreeSpec> = {
  'TREE-A07-F01': [
    'Basic Sibling Reordering by Drag',
    'Dragging a task shows a horizontal insertion line between siblings. Releasing reorders the task inside its parent, and the change is reflected in the event log. In sibling-only mode, dropping into another phase is not possible.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'siblings',
      },
      actions: {
        'Toggle rowDragEnabled': (el) => {
          el.rowDragEnabled = !el.rowDragEnabled;
        },
        'Mode: siblings': (el) => {
          el.rowDragMode = 'siblings';
        },
        'Mode: free': (el) => {
          el.rowDragMode = 'free';
        },
        'Move Cat after Dan': (el) => {
          el.moveNodes(['e4'], 'e5', 'after');
        },
        'Reset data': (el) => {
          el.data = structuredClone(el.data);
        },
      },
      events: [
        'war-node-drag-start',
        'war-node-moved',
        'war-nodes-moved',
        'war-node-drop-rejected',
        'war-node-drag-end',
      ],
      state: (el) =>
        JSON.stringify(
          el.getRootNodes().map((n) => [n.id, n.children.map((c) => c.id)]),
        ),
    },
  ],
  'TREE-A07-F02': [
    'Drop Positions: Before, After and Inside',
    "While hovering the top band of a row, an 'insert before' line appears. The bottom band shows 'insert after', and the middle band highlights the row as the 'inside' target. Changing the slider resizes the bands live in the debug overlay.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Drop zone ratio 0.1': (el) => {
          el.dropZoneRatio = 0.1;
        },
        'Drop zone ratio 0.4': (el) => {
          el.dropZoneRatio = 0.4;
        },
        'Inside leaves: toggle': (el) => {
          el.allowDropInsideLeaves = el.allowDropInsideLeaves === false;
        },
        'Inside insert: first': (el) => {
          el.insideInsertPosition = 'first';
        },
        'Inside insert: last': (el) => {
          el.insideInsertPosition = 'last';
        },
        'Drop Zed inside Office A': (el) => {
          el.moveNodes(['e1'], 'o2', 'inside');
        },
      },
      events: ['war-node-drag-over', 'war-node-moved'],
      state: (el) =>
        JSON.stringify([
          el.getDropPosition('o1', 0.1),
          el.getDropPosition('o1', 0.5),
          el.getDropPosition('o1', 0.9),
        ]),
    },
  ],
  'TREE-A07-F03': [
    'Reparenting Nodes Across Levels',
    'Dropping a manager inside another manager moves the whole team. The indentation updates, and the JSON panel shows the corrected children arrays or parentId values.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Move Office B under Office A': (el) => {
          el.moveNodes(['o1'], 'o2', 'inside');
        },
        'Move Zed to root': (el) => {
          el.moveNodes(['e1'], 'r1', 'after');
        },
        Undo: (el) => {
          el.undoMove();
        },
      },
      events: ['war-node-moved'],
      state: (el) =>
        JSON.stringify(['e1', 'o1'].map((id) => [id, el.getNodeLevel(id)])),
    },
  ],
  'TREE-A07-F04': [
    'Drag Handle Column versus Whole-Row Drag',
    'In column mode, only the grip icon starts a drag and text in cells stays selectable. In row mode, pressing anywhere and moving beyond the threshold starts the drag. Locked rows show a disabled grip and cannot be dragged.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        dragHandle: 'column',
        isRowDraggable: (n) => n.id !== 'e2',
      },
      actions: {
        'Handle: column': (el) => {
          el.dragHandle = 'column';
        },
        'Handle: whole row': (el) => {
          el.dragHandle = 'row';
        },
        'Threshold 12px': (el) => {
          el.dragThresholdPx = 12;
        },
        'Threshold 4px': (el) => {
          el.dragThresholdPx = 4;
        },
      },
      events: ['war-node-drag-start', 'war-node-moved'],
      state: (el) =>
        JSON.stringify({
          handle: el.dragHandle,
          threshold: el.dragThresholdPx ?? 4,
        }),
    },
  ],
  'TREE-A07-F05': [
    'Cycle Prevention During Reparenting',
    "While a parent is dragged, its own subtree rows are dimmed. Hovering them shows a not-allowed cursor and indicator. Releasing there leaves the data unchanged and logs reason 'cycle'.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Try East into Zed': (el) => {
          el.moveNodes(['r1'], 'e1', 'inside');
        },
        'Try East before Zed': (el) => {
          el.moveNodes(['r1'], 'e1', 'before');
        },
        'Try East into itself': (el) => {
          el.moveNodes(['r1'], 'r1', 'inside');
        },
      },
      events: ['war-node-drop-rejected', 'war-node-moved'],
      state: (el) =>
        JSON.stringify({
          descendant: el.isDescendantOf('e1', 'r1'),
          check: el.canMoveNodes(['r1'], 'e1', 'inside'),
        }),
    },
  ],
  'TREE-A07-F06': [
    'Custom Drop Validity Rules',
    'Invalid targets display a not-allowed indicator, plus a tooltip with the custom reason when enabled. Changing rules applies immediately to the next drag-over.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        maxDepth: 3,
        canDrop: (c) =>
          c.target.id === 'o2'
            ? { allowed: false, reason: 'Office A is locked' }
            : true,
      },
      actions: {
        'Max depth 3': (el) => {
          el.maxDepth = 3;
        },
        'Max depth 4': (el) => {
          el.maxDepth = 4;
        },
        'Try Zed into Office A': (el) => {
          el.moveNodes(['e1'], 'o2', 'inside');
        },
        'Try Office B into Zed': (el) => {
          el.moveNodes(['o1'], 'e4', 'inside');
        },
      },
      events: ['war-node-drop-rejected', 'war-node-moved'],
      state: (el) => JSON.stringify(el.canMoveNodes(['e1'], 'o2', 'inside')),
    },
  ],
  'TREE-A07-F07': [
    'Multi-Node Drag',
    'Dragging any selected row moves the whole selection. Dragging an unselected row moves only that row. The selected nodes land together at the drop point in the chosen order.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        selectionMode: 'multiple',
        multiDragEnabled: true,
      },
      actions: {
        'Select Zed and Amy': (el) => {
          el.setSelection(['e1', 'e2']);
        },
        'Select Office B and Zed': (el) => {
          el.setSelection(['o1', 'e1']);
        },
        'Move selection to Office A': (el) => {
          el.moveNodes(el.getSelectedKeys(), 'o2', 'inside');
        },
        'Clear selection': (el) => {
          el.clearSelection();
        },
      },
      events: ['war-nodes-moved', 'war-node-drop-rejected'],
      state: (el) => JSON.stringify(el.getSelectedKeys()),
    },
  ],
  'TREE-A07-F08': [
    'Auto-Expand on Hover',
    "Hovering a collapsed folder in the 'inside' zone shows a progress cue and then expands it after the delay. Leaving earlier cancels the expansion. With restore enabled, folders that were auto-expanded but not used collapse again at drag end.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        defaultExpandDepth: 1,
        autoExpandOnHover: true,
        autoExpandDelayMs: 600,
      },
      actions: {
        'Delay 200ms': (el) => {
          el.autoExpandDelayMs = 200;
        },
        'Delay 1000ms': (el) => {
          el.autoExpandDelayMs = 1000;
        },
        'Restore: toggle': (el) => {
          el.restoreAutoExpandedOnLeave =
            el.restoreAutoExpandedOnLeave === false;
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      events: ['war-node-auto-expanded', 'war-node-drag-cancel'],
      state: (el) =>
        JSON.stringify({
          delay: el.autoExpandDelayMs,
          expanded: el.getExpansionState(),
        }),
    },
  ],
  'TREE-A07-F09': [
    'Auto-Scroll Near Viewport Edges',
    'Holding the dragged item near the bottom edge scrolls down at increasing speed. Moving away stops the scroll. Drop indicators stay accurate while rows virtualize in and out.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        autoScroll: true,
        autoScrollEdgePx: 40,
        autoScrollMaxSpeed: 20,
        viewportRows: 60,
      },
      actions: {
        'Edge 80px': (el) => {
          el.autoScrollEdgePx = 80;
        },
        'Max speed 40': (el) => {
          el.autoScrollMaxSpeed = 40;
        },
        'Auto-scroll: toggle': (el) => {
          el.autoScroll = el.autoScroll === false;
        },
      },
      events: ['war-node-drag-start', 'war-node-drag-cancel'],
      state: (el) =>
        JSON.stringify([0, 20, 40].map((d) => el.dnd.scrollSpeedAt(d))),
    },
  ],
  'TREE-A07-F10': [
    'Custom Drop Indicators',
    'Indicator changes apply live during the next drag. The indent guide offsets the line to show the target level. The custom renderer replaces the default markup for all states.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        showIndentGuide: true,
      },
      actions: {
        'Indent guide: toggle': (el) => {
          el.showIndentGuide = !el.showIndentGuide;
        },
        'Custom renderer': (el) => {
          el.dropIndicatorRenderer = (c) => html`<b>${c.position}</b>`;
        },
        'Default renderer': (el) => {
          el.dropIndicatorRenderer = undefined;
        },
      },
      events: ['war-node-drag-over'],
      state: (el) => JSON.stringify({ guide: !!el.showIndentGuide }),
    },
  ],
  'TREE-A07-F11': [
    'Custom Drag Preview',
    "The preview follows the pointer at the configured offset, updates its badge for multi-drag, and shows a 'not allowed' variant over invalid targets.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        selectionMode: 'multiple',
        multiDragEnabled: true,
        dragPreviewMode: 'row',
      },
      actions: {
        'Preview: row': (el) => {
          el.dragPreviewMode = 'row';
        },
        'Preview: compact': (el) => {
          el.dragPreviewMode = 'compact';
        },
        'Offset 24px': (el) => {
          el.dragPreviewOffset = 24;
        },
      },
      events: [
        'war-node-drag-start',
        'war-node-drag-end',
        'war-node-drag-cancel',
      ],
      state: (el) =>
        JSON.stringify({
          mode: el.dragPreviewMode,
          dragging: el.getDraggedNodes().length,
        }),
    },
  ],
  'TREE-A07-F12': [
    'Cancellable Move Events',
    "Leaving 'Approved' opens a dialog while the row shows a pending state. Cancelling restores the original position; confirming commits the move. Drops on Archive land in the redirected child.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Veto next move': (el) => {
          el.addEventListener(
            'war-before-node-move',
            (e) => e.preventDefault(),
            { once: true },
          );
        },
        'Delay next move 500ms': (el) => {
          el.addEventListener(
            'war-before-node-move',
            (e) => e.detail.waitUntil(new Promise((r) => setTimeout(r, 500))),
            { once: true },
          );
        },
        'Redirect next move to Office A': (el) => {
          el.addEventListener(
            'war-before-node-move',
            (e) => e.detail.setDestination('o2', 'inside'),
            { once: true },
          );
        },
        'Move Zed after Dan': (el) => {
          el.moveNodes(['e1'], 'e5', 'after');
        },
      },
      events: [
        'war-before-node-move',
        'war-node-moved',
        'war-node-move-cancelled',
      ],
      state: (el) =>
        JSON.stringify(
          el.getRootNodes().map((n) => [n.id, n.children.map((c) => c.id)]),
        ),
    },
  ],
  'TREE-A07-F13': [
    'Programmatic Move API and Undo',
    'API moves animate like user drags, fire the same events, and appear on the undo stack. A batch counts as a single undo entry.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        moveHistoryLimit: 20,
      },
      actions: {
        'Move Zed to Office A': (el) => {
          el.moveNodes(['e1'], 'o2', 'inside');
        },
        'Check move (no effect)': (el) => {
          el.canMoveNodes(['r1'], 'e1', 'inside');
        },
        'Batch two moves': (el) => {
          el.batchMoves(async () => {
            await el.moveNodes(['e1'], 'o2', 'inside');
            await el.moveNodes(['e2'], 'o2', 'inside');
          });
        },
        Undo: (el) => {
          el.undoMove();
        },
        Redo: (el) => {
          el.redoMove();
        },
      },
      events: ['war-nodes-moved'],
      state: (el) =>
        JSON.stringify(
          el.getRootNodes().map((n) => [n.id, n.children.map((c) => c.id)]),
        ),
    },
  ],
  'TREE-A07-F14': [
    'Keyboard-Accessible Move Commands',
    'Ctrl+Shift+Up/Down reorders the node, Ctrl+Shift+Right indents it under the previous sibling, and Ctrl+Shift+Left outdents it. Space on a handle enters move mode: arrows choose the target and position, Enter drops, and Escape cancels.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        keyboardMoveEnabled: true,
      },
      actions: {
        'Enter move mode on Zed': (el) => {
          el.enterMoveMode('e1');
        },
        'Exit move mode (cancel)': (el) => {
          el.exitMoveMode(false);
        },
        'Exit move mode (drop)': (el) => {
          el.exitMoveMode(true);
        },
        'Custom indent key': (el) => {
          el.moveKeyBindings = { indent: 'Alt+Shift+ArrowRight' };
        },
      },
      events: [
        'war-move-mode-change',
        'war-node-moved',
        'war-node-move-cancelled',
      ],
      state: (el) => JSON.stringify({ message: el.dnd.announcement }),
    },
  ],
  'TREE-A07-F15': [
    'Drag Cancellation and Failure Recovery',
    'Escape, a drop outside the grid or the timed refresh each cancel the drag with the matching reason. Auto-expanded nodes are restored and auto-scroll stops.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
      },
      actions: {
        'Start drag on Zed': (el) => {
          el.dnd.startDrag(['e1']);
        },
        'Cancel (api)': (el) => {
          el.cancelDrag('api');
        },
        'Cancel (escape)': (el) => {
          el.cancelDrag('escape');
        },
        'Cancel (blur)': (el) => {
          el.cancelDrag('blur');
        },
      },
      events: ['war-node-drag-start', 'war-node-drag-cancel'],
      state: (el) => JSON.stringify({ dragging: el.getDraggedNodes().length }),
    },
  ],
  'TREE-A07-F16': [
    'Drag Behaviour with Sorting and Filtering Active',
    'In disable mode, drag handles show a tooltip explaining why dragging is unavailable. In reparentOnly mode, only inside drops are allowed. In clearSort mode, the drop clears the sort and keeps the dropped order.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        columns: [
          { field: 'name', sortable: true },
          { field: 'salary', type: 'number' },
        ],
        dragWhenSorted: 'disable',
      },
      actions: {
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'asc' }]);
        },
        'Clear sort': (el) => {
          el.clearSort();
        },
        'When sorted: disable': (el) => {
          el.dragWhenSorted = 'disable';
        },
        'When sorted: reparent only': (el) => {
          el.dragWhenSorted = 'reparentOnly';
        },
        'When sorted: clear sort': (el) => {
          el.dragWhenSorted = 'clearSort';
        },
        'Placement: after hidden': (el) => {
          el.filteredSiblingPlacement = 'afterHidden';
        },
        'Try moving Zed': (el) => {
          el.moveNodes(['e1'], 'e3', 'after');
        },
      },
      events: ['war-sort-changed', 'war-node-moved', 'war-node-drop-rejected'],
      state: (el) =>
        JSON.stringify({
          mode: el.dragWhenSorted,
          sorted: el.getSortModel().length,
        }),
    },
  ],
  'TREE-A07-F17': [
    'External Drag Sources into the Grid',
    'Dragging a chip or OS file over the grid shows the normal indicators. Unsupported types show not-allowed. A drop creates nodes at the indicated position; in async mode, a placeholder row appears until the converter resolves.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        externalDropEnabled: true,
        acceptedDropTypes: ['text/plain'],
        externalDropConverter: (dt, ctx) => [
          {
            id: 'x' + Date.now(),
            name: dt.getData('text/plain') || 'Dropped',
            salary: 1,
          },
        ],
      },
      actions: {
        'Simulate drop on Office A': (el) => {
          el.dnd.insertExternal(
            { types: ['text/plain'], getData: () => 'From outside' },
            'o2',
            'inside',
          );
        },
        'Accept only text/uri-list': (el) => {
          el.acceptedDropTypes = ['text/uri-list'];
        },
        'Accept text/plain': (el) => {
          el.acceptedDropTypes = ['text/plain'];
        },
      },
      events: ['war-before-node-move', 'war-external-nodes-inserted'],
      state: (el) =>
        JSON.stringify(
          el.getRootNodes().map((n) => [n.id, n.children.map((c) => c.id)]),
        ),
    },
  ],
  'TREE-A07-F18': [
    'Grid Nodes as Drag Sources to External Targets',
    'Dropping on Trash with removeOnExternalMove enabled deletes the node(s) after a cancellable event. Dropping into the textarea inserts the plain-text serialization.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        externalDragEnabled: true,
        removeOnExternalMove: true,
        dragDataSerializer: (nodes) => ({
          'text/plain': nodes.map((n) => n.row.name).join(', '),
        }),
      },
      actions: {
        'Remove on move: toggle': (el) => {
          el.removeOnExternalMove = !el.removeOnExternalMove;
        },
        'Simulate move drop (Zed)': (el) => {
          el.dnd.completeExternal('move', [el.getNodeById('e1')]);
        },
        'Simulate copy drop (Amy)': (el) => {
          el.dnd.completeExternal('copy', [el.getNodeById('e2')]);
        },
      },
      events: ['war-external-drop-completed', 'war-before-external-remove'],
      state: (el) =>
        JSON.stringify(
          el.getRootNodes().map((n) => [n.id, n.children.map((c) => c.id)]),
        ),
    },
  ],
  'TREE-A07-F19': [
    'Cross-Grid Drag Between Tree Grids',
    'Dragging between the grids shows indicators in the target grid. A move removes the nodes from the source; a copy keeps the source and inserts clones. Grids in different groups refuse drops.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        dragGroup: 'org',
        allowCrossGridDrop: true,
        copyModifierKey: 'ctrl',
      },
      actions: {
        'Group: org': (el) => {
          el.dragGroup = 'org';
        },
        'Group: other': (el) => {
          el.dragGroup = 'other';
        },
        'Copy modifier: alt': (el) => {
          el.copyModifierKey = 'alt';
        },
      },
      events: ['war-nodes-transferred', 'war-before-node-move'],
      state: (el) =>
        JSON.stringify({ group: el.dragGroup, copyKey: el.copyModifierKey }),
    },
  ],
  'TREE-A07-F20': [
    'Server-Persisted Moves with Optimistic Update and Rollback',
    'Optimistic moves appear instantly with a pending marker. Failures animate back to the original position and show an inline error. In non-optimistic mode, rows stay in place with a spinner until the server confirms.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        optimisticMoves: true,
        persistMove: (req) =>
          new Promise((resolve, reject) =>
            setTimeout(
              () =>
                req.newParentId === 'o2'
                  ? reject(new Error('server refused'))
                  : resolve(true),
              600,
            ),
          ),
      },
      actions: {
        'Move Zed to Office B (accepted)': (el) => {
          el.moveNodes(['e1'], 'o1', 'inside');
        },
        'Move Amy to Office A (rejected)': (el) => {
          el.moveNodes(['e2'], 'o2', 'inside');
        },
        'Lazy parent: append': (el) => {
          el.lazyMoveLoad = 'append';
        },
        'Lazy parent: load': (el) => {
          el.lazyMoveLoad = 'load';
        },
      },
      events: ['war-move-rollback', 'war-nodes-moved'],
      state: (el) =>
        JSON.stringify({
          pending: el.pendingMoveCount,
          tree: el.getRootNodes().map((n) => n.children.length),
        }),
    },
  ],
  'TREE-A07-F21': [
    'Touch and Pen Drag Support',
    'A quick swipe scrolls the grid. A long-press lifts the row with visual feedback, then dragging works with the same indicators and rules as mouse drags.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 3,
        columns: treeOrgColumns,
        rowDragEnabled: true,
        rowDragMode: 'free',
        touchDragEnabled: true,
        touchDragDelayMs: 400,
      },
      actions: {
        'Touch delay 200ms': (el) => {
          el.touchDragDelayMs = 200;
        },
        'Touch drag: toggle': (el) => {
          el.touchDragEnabled = !el.touchDragEnabled;
        },
        'Haptics: toggle': (el) => {
          el.dragHapticFeedback = el.dragHapticFeedback === false;
        },
        'Pointer types: mouse only': (el) => {
          el.pointerTypes = ['mouse'];
        },
        'Pointer types: all': (el) => {
          el.pointerTypes = ['mouse', 'pen', 'touch'];
        },
      },
      events: ['war-node-drag-start'],
      state: (el) =>
        JSON.stringify({
          delay: el.touchDragDelayMs,
          types: el.pointerTypes ?? ['mouse', 'pen', 'touch'],
        }),
    },
  ],
};
