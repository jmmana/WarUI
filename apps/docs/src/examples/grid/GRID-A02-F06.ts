import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createCellEditing,
  createCellRenderers,
} from '@warlockcode/warui-core';
import {
  createJsxCellEditor,
  createJsxCellRenderer,
} from '@warlockcode/warui-react';
import { createPeopleGrid, mountGridDemo, type Person } from './_demo/index.js';
import type { Example } from '../../lib/examples.js';

const source = `const renderers = createCellRenderers(api, { columns: [{ id: 'name', cellRenderer:
  createJsxCellRenderer(createRoot, (p) => <strong>{p.formattedValue}</strong>) }] });`;
const react = `import { createRoot } from 'react-dom/client';
const name = createJsxCellRenderer(createRoot, (p) => <strong>{p.formattedValue}</strong>);
const renderers = createCellRenderers(api, { columns: [{ id: 'name', cellRenderer: name }] });`;

export default {
  featureId: 'GRID-A02-F06',
  title: 'React JSX cell renderers and editors',
  description:
    'Cells and editors are written as JSX and mounted with createRoot from react-dom.',
  expectedBehavior:
    'Focusing a row renders its name with JSX. Saving in the JSX editor changes the value in the grid.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createJsxCellRenderer',
      description: 'Turns a JSX function into a cell renderer.',
    },
    {
      kind: 'Function',
      name: 'createJsxCellEditor',
      description: 'Mounts a JSX editor with commit and cancel.',
    },
  ],
  sources: {
    html: source,
    react,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const renderers = createCellRenderers(grid, {
      columns: [
        {
          id: 'name',
          cellRenderer: createJsxCellRenderer<Person>(createRoot, (p) =>
            createElement('strong', null, p.formattedValue),
          ),
        },
      ],
    });
    const editing = createCellEditing(grid, {
      columns: [{ id: 'name', editable: true }],
    });
    const mountEditor = createJsxCellEditor(createRoot, (p) =>
      createElement(
        'form',
        {
          onSubmit: (event: {
            preventDefault(): void;
            currentTarget: EventTarget;
          }) => {
            event.preventDefault();
            const form = event.currentTarget as HTMLFormElement;
            p.commit(form.querySelector('input')?.value ?? p.value);
          },
        },
        createElement('input', {
          'aria-label': p.label,
          defaultValue: p.value,
        }),
        createElement('button', { type: 'submit' }, 'Save'),
      ),
    );
    let cell: HTMLElement | undefined;
    let editor: HTMLElement | undefined;
    let unmount: (() => void) | undefined;
    const show = (rowId: string) => {
      const node = grid.getRowNode(rowId);
      if (!node || !cell || !editor) return;
      unmount?.();
      renderers.mount(cell, node.data, 'name');
      unmount = mountEditor(editor, {
        value: node.data.name,
        label: editing.getEditorLabel(rowId, 'name'),
        commit: (value) => {
          editing.startEditing(rowId, 'name');
          editing.setEditorValue(value);
          editing.stopEditing();
          show(rowId);
        },
        cancel: () => editing.stopEditing(true),
      });
    };
    const demo = mountGridDemo(target, {
      grid,
      editable: [],
      onActiveCellChange: (active) => active?.rowId && show(active.rowId),
    });
    cell = demo.box('JSX cell').appendChild(document.createElement('div'));
    editor = demo.box('JSX editor').appendChild(document.createElement('div'));
    show('0');
  },
} satisfies Example;
