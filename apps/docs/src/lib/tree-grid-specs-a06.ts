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

export const treeSpecsA06: Record<string, TreeSpec> = {
  'TREE-A06-F01': [
    'Inline Cell Editing with Text Editor',
    'Double-clicking an editable cell opens a text input containing the current value. Enter or blur commits the change and Escape restores the original value. The expand/collapse toggle and indentation stay visible and clickable while editing, and read-only cells never open an editor.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
      },
      actions: {
        'Toggle Name editable': (el) => {
          el.columns = el.columns.map((c) =>
            c.field === 'name' ? { ...c, editable: !c.editable } : c,
          );
        },
        'Edit trigger: single click': (el) => {
          el.editTriggers = ['click', 'enter', 'f2'];
        },
        'Edit trigger: double click': (el) => {
          el.editTriggers = ['dblclick', 'enter', 'f2'];
        },
        'Commit on blur: toggle': (el) => {
          el.commitOnBlur = el.commitOnBlur === false;
        },
        'Edit first row': (el) => {
          el.startCellEdit('r1', 'name');
        },
      },
      events: [
        'war-cell-edit-start',
        'war-cell-edit-commit',
        'war-cell-edit-cancel',
      ],
      state: (el) =>
        JSON.stringify({
          dirty: el.isDirty(),
          pending: el.getPendingChanges().length,
        }),
    },
  ],
  'TREE-A06-F02': [
    'Built-in Typed Editors: Number, Date, Select, Checkbox',
    'Each column opens its matching editor. Number values outside min/max are clamped or rejected according to the configuration. The date editor accepts typed or picked dates and commits an ISO value. The select editor lists its options and supports type-ahead. The checkbox toggles directly without entering a separate edit state when that option is enabled.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        columns: [
          { field: 'name' },
          {
            field: 'salary',
            type: 'number',
            editable: true,
            editorParams: { min: 0, max: 50, locale: 'en-US' },
          },
          {
            field: 'when',
            editable: true,
            editor: 'date',
            editorParams: { locale: 'en-US' },
          },
          {
            field: 'level',
            editable: true,
            editor: 'select',
            editorParams: {
              options: (n) =>
                n.id.startsWith('e') ? ['junior', 'senior'] : ['lead'],
            },
          },
          { field: 'on', editable: true, type: 'boolean' },
        ],
      },
      actions: {
        'Number max 20': (el) => {
          el.columns = el.columns.map((c) =>
            c.field === 'salary'
              ? { ...c, editorParams: { ...c.editorParams, max: 20 } }
              : c,
          );
        },
        'Locale: de-DE': (el) => {
          el.columns = el.columns.map((c) =>
            c.editorParams
              ? { ...c, editorParams: { ...c.editorParams, locale: 'de-DE' } }
              : c,
          );
        },
        'Edit salary of Zed': (el) => {
          el.startCellEdit('e1', 'salary');
        },
      },
      events: ['war-cell-edit-commit'],
      state: (el) =>
        JSON.stringify(
          el.getChangeSet().updated.map((u) => [u.id, u.field, u.newValue]),
        ),
    },
  ],
  'TREE-A06-F03': [
    'Keyboard Edit Navigation and Triggers',
    'Typing a printable character on a focused editable cell opens the editor with that character as the input. Tab commits the edit and opens the next editable cell. Enter commits the edit and moves to the next visible row, skipping rows hidden inside collapsed branches.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        startEditOnType: true,
      },
      actions: {
        'Start edit on typing: toggle': (el) => {
          el.startEditOnType = !el.startEditOnType;
        },
        'Enter moves: down': (el) => {
          el.enterNavigation = 'down';
        },
        'Enter moves: right': (el) => {
          el.enterNavigation = 'right';
        },
        'Enter moves: stay': (el) => {
          el.enterNavigation = 'stay';
        },
        'Tab skips read-only: toggle': (el) => {
          el.skipReadOnlyOnTab = el.skipReadOnlyOnTab === false;
        },
        'Wrap Tab to next row: toggle': (el) => {
          el.wrapTab = el.wrapTab === false;
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      events: [
        'war-cell-edit-start',
        'war-cell-edit-commit',
        'war-cell-edit-cancel',
      ],
      state: (el) => JSON.stringify({ dirty: el.isDirty() }),
    },
  ],
  'TREE-A06-F04': [
    'Row Edit Mode',
    'Activating a row opens editors in all of its editable cells. Save commits every change in a single rowEditCommit event and Cancel reverts every cell in the row. Moving focus to another row either commits or blocks according to the configuration.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'row',
        rowEditActions: true,
      },
      actions: {
        'Inline Save/Cancel: toggle': (el) => {
          el.rowEditActions = !el.rowEditActions;
        },
        'Commit on row blur: toggle': (el) => {
          el.commitOnRowBlur = el.commitOnRowBlur === false;
        },
        'Multiple rows: toggle': (el) => {
          el.allowMultipleRowEdits = !el.allowMultipleRowEdits;
        },
        'Edit row East': (el) => {
          el.startRowEdit('r1');
        },
      },
      events: [
        'war-row-edit-start',
        'war-row-edit-commit',
        'war-row-edit-cancel',
      ],
      state: (el) =>
        JSON.stringify({
          dirty: el.isDirty(),
          pending: el.getPendingChanges().length,
        }),
    },
  ],
  'TREE-A06-F05': [
    'Batch Edit Mode with Save and Discard',
    'Each edited cell is marked as pending and the counter increases. Save All emits a single batchSave event containing every change and clears the pending markers. Discard All reverts every pending change.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'batch',
        batchToolbar: true,
      },
      actions: {
        'Highlight pending: toggle': (el) => {
          el.highlightPending = el.highlightPending === false;
        },
        'Save all': (el) => {
          el.saveBatch();
        },
        'Discard all': (el) => {
          el.discardBatch();
        },
      },
      events: ['war-cell-edit-commit', 'war-batch-save', 'war-batch-discard'],
      state: (el) =>
        JSON.stringify({
          dirty: el.isDirty(),
          pending: el.getPendingChanges().length,
        }),
    },
  ],
  'TREE-A06-F06': [
    'Custom Editor Slots',
    'The custom editors render inside the cell or in a popup. Calling commit() writes the value and fires the standard commit events. Escape cancels the edit even while focus is inside the custom component.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        columns: [
          {
            field: 'name',
            editable: true,
            editorSlot: (c) =>
              html`<input
                class="slot"
                .value=${String(c.value)}
                aria-label=${'Custom ' + c.node.id}
                @input=${(e) => c.setValue(e.target.value)}
                @keydown=${(e) => {
                  if (e.key === 'Enter') c.commit();
                }}
              />`,
          },
          { field: 'salary', type: 'number' },
        ],
      },
      actions: {
        'Edit Office B': (el) => {
          el.startCellEdit('o1', 'name');
        },
      },
      events: [
        'war-cell-edit-start',
        'war-cell-edit-commit',
        'war-cell-edit-cancel',
      ],
      state: (el) =>
        JSON.stringify(
          el.getChangeSet().updated.map((u) => [u.id, u.newValue]),
        ),
    },
  ],
  'TREE-A06-F07': [
    'Synchronous Validation with Error Display',
    'Entering an invalid value marks the cell as invalid and shows a message. When commit blocking is enabled, the editor stays open until the value is valid. When blocking is disabled, the value is committed and the cell keeps an error marker.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        columns: [
          {
            field: 'name',
            editable: true,
            validators: [
              (v) =>
                String(v).length < 3 ? 'At least 3 characters' : undefined,
            ],
          },
          { field: 'salary', type: 'number' },
        ],
        errorDisplay: 'inline',
      },
      actions: {
        'Block commit on error: toggle': (el) => {
          el.blockCommitOnError = el.blockCommitOnError === false;
        },
        'Validate on input': (el) => {
          el.validationMode = 'input';
        },
        'Edit East': (el) => {
          el.startCellEdit('r1', 'name');
        },
      },
      events: [
        'war-validation-fail',
        'war-validation-pass',
        'war-cell-edit-commit',
      ],
      state: (el) =>
        JSON.stringify(el.getValidationErrors().map((e) => [e.id, e.message])),
    },
  ],
  'TREE-A06-F08': [
    'Asynchronous Validation with Pending State',
    'Typing shows a spinner in the cell after the debounce period. Earlier requests are aborted when the user keeps typing. The final result marks the cell valid or invalid. Commit either waits for the pending result or is rejected, according to the configuration.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        validationMode: 'input',
        columns: [
          {
            field: 'name',
            editable: true,
            asyncValidators: [
              (v, c) =>
                new Promise((resolve, reject) => {
                  const t = setTimeout(
                    () =>
                      resolve(
                        String(v) === 'taken' ? 'Name is taken' : undefined,
                      ),
                    300,
                  );
                  c.signal.addEventListener('abort', () => clearTimeout(t));
                }),
            ],
          },
          { field: 'salary', type: 'number' },
        ],
      },
      actions: {
        'Debounce 200ms': (el) => {
          el.asyncValidationDebounce = 200;
        },
        'Commit while pending: toggle': (el) => {
          el.commitWhilePending = !el.commitWhilePending;
        },
        'Edit East': (el) => {
          el.startCellEdit('r1', 'name');
        },
      },
      events: [
        'war-validation-pending',
        'war-validation-fail',
        'war-validation-pass',
      ],
      state: (el) =>
        JSON.stringify({
          pending: el.edit.pending.size,
          errors: el.getValidationErrors().length,
        }),
    },
  ],
  'TREE-A06-F09': [
    'Hierarchical and Row-Level Validation Rules',
    "Editing a child's budget re-evaluates the parent. A violation flags the parent row and shows the offending total. Warnings are styled differently from errors and do not block commit.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        revalidateAncestors: true,
        validationSummary: true,
        treeValidators: [
          (n, c) =>
            c.children.some((k) => k.row.salary > 25)
              ? {
                  message: n.row.name + ' has a salary above 25',
                  severity: 'error',
                }
              : undefined,
          (n, c) =>
            n.id === 'r1' && c.children.length > 1
              ? { message: 'Large team', severity: 'warning' }
              : undefined,
        ],
      },
      actions: {
        'Revalidate ancestors: toggle': (el) => {
          el.revalidateAncestors = !el.revalidateAncestors;
        },
        'Revalidate Office B': (el) => {
          el.revalidateNode('o1');
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      events: [
        'war-validation-fail',
        'war-validation-pass',
        'war-cell-edit-commit',
      ],
      state: (el) =>
        JSON.stringify(el.getValidationErrors().map((e) => [e.id, e.severity])),
    },
  ],
  'TREE-A06-F10': [
    'Dirty Tracking and Change Indicators',
    "Edited cells show a marker. Collapsed ancestors show an aggregated 'contains changes' badge when propagation is enabled. The inspector lists updated, added and deleted nodes. 'Mark clean' resets the baseline.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        trackChanges: true,
        dirtyPropagation: true,
      },
      actions: {
        'Mark clean': (el) => {
          el.markClean();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
        'Expand all': (el) => {
          el.expandAll();
        },
        'Indicator: none': (el) => {
          el.dirtyIndicator = 'none';
        },
        'Indicator: cell': (el) => {
          el.dirtyIndicator = 'cell';
        },
        'Add child to East': (el) => {
          el.addChild('r1');
        },
      },
      events: ['war-dirty-state-change'],
      state: (el) =>
        JSON.stringify({ dirty: el.isDirty(), set: el.getChangeSet() }),
    },
  ],
  'TREE-A06-F11': [
    'Undo/Redo Stack',
    'Every edit appends an entry to the history. Undo reverts the most recent entry, restores the expansion state and position of affected nodes, and focuses the affected cell. Making a new edit after an undo clears the redo branch.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        undoRedo: { enabled: true, limit: 20 },
      },
      actions: {
        Undo: (el) => {
          el.undo();
        },
        Redo: (el) => {
          el.redo();
        },
        'Clear history': (el) => {
          el.clearHistory();
        },
        'Delete Office B': (el) => {
          el.deleteNode('o1');
        },
        'Two adds as one step': (el) => {
          el.beginTransaction();
          el.addChild('r1');
          el.addChild('r1');
          el.endTransaction();
        },
      },
      events: ['war-history-change'],
      state: (el) =>
        JSON.stringify({
          canUndo: el.canUndo(),
          canRedo: el.canRedo(),
          dirty: el.isDirty(),
        }),
    },
  ],
  'TREE-A06-F12': [
    'Add Child Node',
    'Adding a child to a collapsed parent expands it, inserts the node at the configured position, scrolls it into view and opens its first editable cell when auto-edit is enabled. Cancelling the first edit of a blank node can remove that node.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        editOnAdd: true,
        autoExpandOnAdd: true,
      },
      actions: {
        'Add child to East': (el) => {
          el.addChild('r1');
        },
        'Add child to Zed (leaf)': (el) => {
          el.addChild('e1');
        },
        'Insert first: toggle': (el) => {
          el.childInsertPosition =
            el.childInsertPosition === 'first' ? 'last' : 'first';
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      events: ['war-before-node-add', 'war-node-add'],
      state: (el) => JSON.stringify(el.getChangeSet().added),
    },
  ],
  'TREE-A06-F13': [
    'Add Sibling Node',
    'The new node appears adjacent to the reference node with identical indentation and parent, and is focused for editing. A root-level sibling is allowed only if that option is enabled.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        allowRootInsert: true,
      },
      actions: {
        'Sibling before Zed': (el) => {
          el.addSibling('e1', 'before');
        },
        'Sibling after Zed': (el) => {
          el.addSibling('e1', 'after');
        },
        'Root sibling after East': (el) => {
          el.addSibling('r1', 'after');
        },
        'Allow root insert: toggle': (el) => {
          el.allowRootInsert = el.allowRootInsert === false;
        },
      },
      events: ['war-node-add', 'war-permission-denied'],
      state: (el) => JSON.stringify(el.getChangeSet().added),
    },
  ],
  'TREE-A06-F14': [
    'Delete Node with Subtree',
    'Deleting a parent node shows a confirmation that states the descendant count. Confirming removes the whole subtree and moves focus to the configured target. Undo restores the subtree exactly as it was.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        selectionMode: 'multiple',
        confirmDelete: (message) => {
          return message.startsWith('Delete');
        },
      },
      actions: {
        'Delete Office B': (el) => {
          el.deleteNode('o1');
        },
        'Delete selection': (el) => {
          el.deleteNodes(el.getSelectedKeys());
        },
        'Report only roots': (el) => {
          el.deleteReporting = 'root';
        },
        'Report all nodes': (el) => {
          el.deleteReporting = 'all';
        },
        Undo: (el) => {
          el.undo();
        },
      },
      events: ['war-before-node-delete', 'war-node-delete'],
      state: (el) => JSON.stringify(el.getChangeSet().deleted),
    },
  ],
  'TREE-A06-F15': [
    'Edit Lifecycle Events',
    'Each interaction appends events to the log in a deterministic order. Cancelling in beforeEditStart prevents the editor from opening. A transform in beforeEditCommit changes the committed value.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
      },
      actions: {
        'Mode: cell': (el) => {
          el.editMode = 'cell';
        },
        'Mode: row': (el) => {
          el.editMode = 'row';
        },
        'Mode: batch': (el) => {
          el.editMode = 'batch';
        },
        'Edit East': (el) => {
          el.startCellEdit('r1', 'name');
        },
      },
      events: [
        'war-before-edit-start',
        'war-edit-start',
        'war-value-change',
        'war-before-edit-commit',
        'war-edit-commit',
        'war-edit-cancel',
      ],
      state: (el) =>
        JSON.stringify({
          dirty: el.isDirty(),
          pending: el.getPendingChanges().length,
        }),
    },
  ],
  'TREE-A06-F16': [
    'Per-Node Edit and Structure Permissions',
    'Restricted cells do not open editors. Context menu actions are hidden or disabled according to the permission callbacks. Switching role re-evaluates the permissions live.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        permissionInheritance: true,
        isCellEditable: (n) => n.id !== 'e5',
        canDelete: (n) => n.id !== 'e2',
        canAddChild: (n) => n.id !== 'o2',
      },
      actions: {
        'Lock Office B subtree': (el) => {
          el.getNodeById('o1').row.readOnly = true;
          el.requestUpdate();
        },
        'Unlock Office B subtree': (el) => {
          el.getNodeById('o1').row.readOnly = false;
          el.requestUpdate();
        },
        'Inheritance: toggle': (el) => {
          el.permissionInheritance = !el.permissionInheritance;
        },
        'Try delete Office B': (el) => {
          el.deleteNode('o1');
        },
        'Try edit Dan': (el) => {
          el.startCellEdit('e5', 'name');
        },
      },
      events: ['war-permission-denied', 'war-node-delete'],
      state: (el) => JSON.stringify({ dirty: el.isDirty() }),
    },
  ],
  'TREE-A06-F17': [
    'Hierarchy-Aware Clipboard Copy',
    'Ctrl+C on selected rows writes a text representation that preserves hierarchy. When descendant inclusion is enabled, collapsed children are included. The JSON format contains the parent-child structure.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        selectionMode: 'multiple',
        clipboard: {
          copy: true,
          includeDescendants: false,
          indentFormat: 'spaces',
          includeHeaders: false,
          formats: ['text', 'json'],
        },
      },
      actions: {
        'Select East + Office B': (el) => {
          el.setSelection(['r1', 'o1']);
        },
        'Include descendants: toggle': (el) => {
          el.clipboard = {
            ...el.clipboard,
            includeDescendants: !el.clipboard.includeDescendants,
          };
        },
        'Indent: tabs': (el) => {
          el.clipboard = { ...el.clipboard, indentFormat: 'tabs' };
        },
        'Headers: toggle': (el) => {
          el.clipboard = {
            ...el.clipboard,
            includeHeaders: !el.clipboard.includeHeaders,
          };
        },
        Copy: (el) => {
          el.copySelection();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
      events: ['war-copy'],
      state: (el) => JSON.stringify((el.clip.lastPayload || { text: '' }).text),
    },
  ],
  'TREE-A06-F18': [
    'Hierarchy-Aware Paste: Insert as Children or Siblings',
    'Pasting creates nodes that mirror the indentation, rooted at the chosen position. The optional preview shows the resulting structure before it is applied. The whole paste undoes as a single step.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        clipboard: {
          copy: true,
          paste: true,
          pasteMode: 'children',
          parseHierarchy: true,
          indentDetection: true,
        },
      },
      actions: {
        'Paste indented text under East': (el) => {
          el.pasteNodes('Team A\n  Alice\n  Bob\nTeam B', 'r1');
        },
        'Paste as siblings of Zed': (el) => {
          el.pasteNodes('One\nTwo', 'e1', { mode: 'siblings' });
        },
        Undo: (el) => {
          el.undo();
        },
      },
      events: ['war-before-paste', 'war-paste'],
      state: (el) => JSON.stringify(el.getChangeSet().added.length),
    },
  ],
  'TREE-A06-F19': [
    'Range Paste into Existing Cells with Validation',
    "Values are written row by row down the visible rows, parsed according to column type, and validated. With 'leaves only' selected, parent rows are skipped. A report lists the applied, skipped and invalid cells.",
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        pasteInvalidPolicy: 'skip',
        columns: [
          { field: 'name', editable: true },
          {
            field: 'salary',
            type: 'number',
            editable: true,
            validators: [(v) => (v < 0 ? 'Negative' : undefined)],
          },
          { field: 'id' },
        ],
      },
      actions: {
        'Paste 3 rows (skip invalid)': (el) => {
          el.pasteCells('A\t10\nB\toops\nC\t-5', 'r1', 'name', {
            policy: 'skip',
          });
        },
        'Paste 3 rows (abort all)': (el) => {
          el.pasteCells('A\t10\nB\toops\nC\t-5', 'r1', 'name', {
            policy: 'abort',
          });
        },
        'Paste onto read-only column': (el) => {
          el.pasteCells('X\t1\tZ', 'r1', 'name');
        },
        Undo: (el) => {
          el.undo();
        },
      },
      events: ['war-paste'],
      state: (el) =>
        JSON.stringify(
          el.clip.lastReport
            ? {
                applied: el.clip.lastReport.applied.length,
                invalid: el.clip.lastReport.invalid.length,
                skipped: el.clip.lastReport.skipped.length,
                aborted: el.clip.lastReport.aborted,
              }
            : {},
        ),
    },
  ],
  'TREE-A06-F20': [
    'Async Persistence with Optimistic Updates and Rollback',
    'Edits show a saving indicator and are applied immediately when optimistic updates are enabled. When a save fails, the change reverts and an error with a retry action is shown on the node. New nodes receive their server ids, which replace their temporary ids.',
    {
      data: treeOrg,
      props: {
        defaultExpandDepth: 2,
        columns: treeEditColumns,
        editMode: 'cell',
        persistMode: 'auto',
        optimisticUpdates: true,
        saveOperation: (op) =>
          new Promise((resolve, reject) =>
            setTimeout(
              () =>
                op.id === 'e5' ||
                (op.changes && op.changes.some((c) => c.newValue === 'fail'))
                  ? reject(new Error('rejected'))
                  : resolve(op.type === 'add' ? { id: 'srv-' + op.opId } : {}),
              400,
            ),
          ),
      },
      actions: {
        'Add child (temp id)': (el) => {
          el.addChild('r1', { id: 'tmp-' + Date.now() });
        },
        'Rename Zed to fail': (el) => {
          el.startCellEdit('e1', 'name');
        },
        'Retry failed saves': (el) => {
          el.retrySave();
        },
        'Rollback Zed': (el) => {
          el.rollbackNode('e1');
        },
      },
      events: ['war-save-start', 'war-save-success', 'war-save-error'],
      state: (el) => JSON.stringify({ dirty: el.isDirty() }),
    },
  ],
};
