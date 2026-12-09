import type { Example } from '../../lib/examples.js';
import { createEditLifecycle } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `import { createEditLifecycle } from '@warlockcode/warui-core';

const editing = createEditLifecycle(api, {
  columns: [{ id: 'name', editable: true }],
  onBeforeEditStart: (e) => { if (e.row.locked) e.preventDefault(); },
  onBeforeCommit: (e) => e.setValue(String(e.newValue).toUpperCase()),
  onCommit: (e) => audit(e.rowId, e.oldValue, e.newValue, e.source),
});
editing.startEditing('3', 'name');
editing.setEditorValue('ada');
editing.commit();
`;

export default {
  featureId: 'GRID-A14-F19',
  title: 'Edit lifecycle events',
  description:
    'Events around cell editing. Before events can be cancelled and onBeforeCommit can change the stored value.',
  expectedBehavior:
    'Each edit shows its event sequence in the timeline. Cancelling a before event stops the next step. Values changed in onBeforeCommit are the ones that get stored.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createEditLifecycle',
      description: 'Wraps cell editing with ordered lifecycle events.',
    },
    {
      kind: 'Event',
      name: 'onBeforeEditStart',
      description: 'Cancellable with event.preventDefault().',
    },
    {
      kind: 'Event',
      name: 'onBeforeCommit',
      description: 'Cancellable; event.setValue() changes the stored value.',
    },
    {
      kind: 'Event',
      name: 'onEditorValueChanging',
      description: 'Fires for each editor value change.',
    },
    {
      kind: 'Event',
      name: 'onCommit',
      description: 'Fires after the value is stored.',
    },
    {
      kind: 'Event',
      name: 'onEditCancel',
      description: 'Fires when an edit is cancelled, before editEnd.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid();
    const demo = mountGridDemo(target, { grid, editable: [] });
    const status = demo.output('Edit status', 'Idle', 'Edit state');
    const log = demo.log('Event timeline', 'Timeline');
    let cancelStart = false;
    let upper = false;
    let keystrokes = false;
    let column = 'name';
    let rowId = '3';
    const text = (v: unknown) =>
      v === undefined || v === null ? '' : String(v as string);
    const note = (e: {
      type: string;
      columnId: string;
      oldValue: unknown;
      newValue: unknown;
      source: string;
    }) =>
      log.add(
        `${e.type}: ${e.columnId} ${text(e.oldValue)} → ${text(e.newValue)} (${e.source})`,
      );
    let editor: HTMLInputElement | undefined;
    const lifecycle = createEditLifecycle(grid, {
      columns: [
        { id: 'name', editable: true },
        { id: 'age', editable: true },
      ],
      onBeforeEditStart(e) {
        note(e);
        if (cancelStart && e.columnId === 'name') e.preventDefault();
      },
      onEditStart: note,
      onEditorValueChanging(e) {
        if (keystrokes) note(e);
      },
      onBeforeCommit(e) {
        note(e);
        if (upper && typeof e.newValue === 'string')
          e.setValue(e.newValue.toUpperCase());
      },
      onCommit(e) {
        note(e);
        status.value = `Committed ${text(e.newValue)}`;
      },
      onEditCancel: note,
      onEditEnd(e) {
        note(e);
        if (editor) editor.value = '';
        demo.refresh();
      },
      announce: (message) => {
        status.value = message;
      },
    });
    demo.toggle('Cancel every edit start on column name', false, (on) => {
      cancelStart = on;
    });
    demo.toggle('Change the value in onBeforeCommit', false, (on) => {
      upper = on;
    });
    demo.toggle('Log every keystroke', false, (on) => {
      keystrokes = on;
    });
    demo.select(
      'Column',
      [
        ['name', 'Name'],
        ['age', 'Age'],
      ],
      (value) => {
        column = value;
      },
      'name',
    );
    demo.input('Row id', { value: '3' }, (value) => {
      rowId = value.trim();
    });
    editor = demo.input('Editor value', {}, (value) =>
      lifecycle.setEditorValue(value, 'keyboard'),
    );
    demo.button('Start edit', () => {
      try {
        if (lifecycle.startEditing(rowId, column, 'keyboard')) {
          status.value = `Editing ${column} of row ${rowId}`;
          if (editor) editor.value = lifecycle.getEditingCell()?.value ?? '';
        }
      } catch (error) {
        status.value = error instanceof Error ? error.message : 'Invalid cell';
      }
    });
    demo.button('Commit', () => {
      lifecycle.commit('keyboard');
    });
    demo.button('Cancel edit', () => {
      lifecycle.cancel('keyboard');
    });
    demo.button('Clear log', () => log.clear());
  },
} satisfies Example;
