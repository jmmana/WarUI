import {
  createSelectEditor,
  type GridApi,
  type SelectEditor,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { createSelectEditor } from '@warlockcode/warui-core';

const editor = createSelectEditor(grid, {
  columns: [
    { id: 'departmentId', editor: 'select',
      editorParams: { options: departments, valueField: 'id', labelField: 'name' } },
    { id: 'title', editor: 'combo',
      editorParams: { optionsFn: (row) => titlesFor(row.departmentId), allowFreeText: true } },
  ],
  onInvalidated: ({ columnIds }) => console.log(columnIds),
});
input.addEventListener('keydown', (e) => editor.handleKey(e, rowId, 'title'));`;

interface Employee {
  id: string;
  name: string;
  departmentId: number;
  title: string;
}

const departments = [
  { id: 1, name: 'Engineering' },
  { id: 2, name: 'Sales' },
  { id: 3, name: 'Support' },
];
const titlesBy: Record<number, string[]> = {
  1: ['Developer', 'Architect'],
  2: ['Account Executive', 'Sales Manager'],
  3: ['Support Agent'],
};
const allTitles = [...new Set(Object.values(titlesBy).flat())];

export default {
  featureId: 'GRID-A14-F09',
  title: 'Select and combo editor',
  description:
    'Pick a value from a list, as a strict select or a combo that accepts free text. The stored id is shown as its label.',
  expectedBehavior:
    'The list opens with the current value highlighted and typing filters it. Combo mode commits unmatched text as typed. Row-dependent options change when the department changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSelectEditor',
      description: 'Creates a select and combo editor over a grid.',
      type: '(api, options) => SelectEditor',
    },
    {
      kind: 'Property',
      name: 'editorParams.valueField',
      description: 'Key of the stored value in an option.',
      type: 'string',
    },
    {
      kind: 'Property',
      name: 'editorParams.allowFreeText',
      description: 'Combo mode commits unmatched text.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'editorParams.optionsFn',
      description: 'Options for one row.',
      type: '(row) => options',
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
    const doc = target.ownerDocument;
    const deptName = (id: number) =>
      departments.find((d) => d.id === id)?.name ?? String(id);
    const demo = mountGridDemo<Employee>(target, {
      label: 'Employees',
      selection: 'none',
      editable: [],
      height: 240,
      data: [
        { id: '1', name: 'Ana', departmentId: 1, title: 'Developer' },
        { id: '2', name: 'Ben', departmentId: 2, title: 'Account Executive' },
        { id: '3', name: 'Cleo', departmentId: 3, title: 'Support Agent' },
      ],
      gridOptions: { getRowId: (r: Employee) => r.id },
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        {
          id: 'departmentId',
          header: 'Department',
          valueGetter: (r: Employee) => deptName(r.departmentId),
        },
        { id: 'title', field: 'title', header: 'Title' },
      ],
    });
    const grid = demo.grid as GridApi<Employee>;
    const last = demo.output('Last change', 'No change yet', 'Select editor');
    const announce = demo.output('Announcement', '', 'Select editor');
    const invalid = demo.output('Invalidated', '', 'Select editor');
    const box = demo.box('Employee editors');
    const wrap = doc.createElement('div');
    wrap.style.cssText = 'display:grid;gap:10px';
    box.append(wrap);

    let rowId = '1';
    let strictTitle = false;
    let filterable = true;
    let dependent = true;
    let editor: SelectEditor;

    const build = () => {
      editor = createSelectEditor(grid, {
        columns: [
          {
            id: 'departmentId',
            editor: 'select',
            editorParams: {
              options: departments,
              valueField: 'id',
              labelField: 'name',
              filterable,
            },
          },
          {
            id: 'title',
            editor: strictTitle ? 'select' : 'combo',
            editorParams: {
              ...(dependent
                ? { optionsFn: (r: Employee) => titlesBy[r.departmentId] ?? [] }
                : { options: allTitles }),
              filterable,
            },
          },
        ],
        onCellValueChanged(e) {
          const name = grid.getRowNode(e.rowId)?.data.name ?? e.rowId;
          const h = e.columnId === 'title' ? 'Title' : 'Department';
          last.value = `${name}, ${h}: ${String(e.oldValue)} → ${String(e.newValue)}`;
          invalid.value = '';
        },
        onInvalidated(e) {
          invalid.value = `Invalidated: ${e.columnIds.map((c) => (c === 'title' ? 'Title' : 'Department')).join(', ')}`;
        },
        onAnnounce(text) {
          announce.value = text;
        },
      });
    };

    const painters: (() => void)[] = [];
    const paintAll = () => {
      for (const p of painters) p();
      demo.refresh();
    };
    const makeCombo = (columnId: string, label: string) => {
      const field = doc.createElement('div');
      field.style.cssText = 'position:relative;max-width:280px';
      const input = doc.createElement('input');
      input.type = 'text';
      input.setAttribute('aria-label', label);
      input.autocomplete = 'off';
      input.style.width = '100%';
      const list = doc.createElement('ul');
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', `${label} options`);
      list.style.cssText =
        'margin:0;padding:2px;list-style:none;border:1px solid currentColor;border-radius:4px;max-height:140px;overflow:auto;background:Canvas;color:CanvasText';
      field.append(input, list);
      const paint = () => {
        const state = editor.getState();
        const open =
          state.open && state.rowId === rowId && state.columnId === columnId;
        const aria = editor.getAria(rowId, columnId);
        for (const [k, v] of Object.entries(aria))
          input.setAttribute(k, String(v));
        if (!open) input.removeAttribute('aria-activedescendant');
        input.setAttribute('aria-controls', `${state.listboxId}-${columnId}`);
        list.id = `${state.listboxId}-${columnId}`;
        const display = editor.getDisplay(rowId, columnId);
        input.value = open ? state.query : display.text;
        input.setAttribute('aria-invalid', String(display.flagged));
        list.hidden = !open;
        list.replaceChildren();
        if (open)
          for (const o of editor.getWindow(0, 50)) {
            const li = doc.createElement('li');
            const oa = editor.getOptionAria(o.index);
            li.id = oa.id;
            li.setAttribute('role', 'option');
            li.setAttribute(
              'aria-selected',
              String(o.index === state.activeIndex),
            );
            li.textContent = o.label;
            li.style.cssText =
              'padding:2px 6px;cursor:pointer;' +
              (o.index === state.activeIndex
                ? 'font-weight:700;text-decoration:underline'
                : '');
            li.addEventListener('mousedown', (e) => {
              e.preventDefault();
              editor.select(o.value);
              paintAll();
            });
            list.append(li);
          }
      };
      painters.push(paint);
      input.addEventListener('click', () => {
        editor.open(rowId, columnId);
        paintAll();
      });
      input.addEventListener('input', () => {
        editor.open(rowId, columnId);
        editor.setQuery(input.value);
        paintAll();
      });
      input.addEventListener('keydown', (e) => {
        if (editor.handleKey(e, rowId, columnId)) paintAll();
      });
      input.addEventListener('blur', () => {
        editor.cancel();
        paintAll();
      });
      const row = doc.createElement('label');
      row.style.cssText = 'display:grid;gap:4px';
      row.append(doc.createTextNode(label), field);
      return row;
    };

    const rebuild = () => {
      editor?.cancel();
      build();
      wrap.replaceChildren(
        ...((painters.length = 0),
        [makeCombo('departmentId', 'Department'), makeCombo('title', 'Title')]),
      );
      paintAll();
    };

    demo.select(
      'Employee',
      [
        ['1', 'Ana'],
        ['2', 'Ben'],
        ['3', 'Cleo'],
      ],
      (v) => {
        rowId = v;
        paintAll();
      },
      '1',
    );
    demo.toggle('Title is a strict select', false, (on) => {
      strictTitle = on;
      rebuild();
    });
    demo.toggle('Filter options while typing', true, (on) => {
      filterable = on;
      rebuild();
    });
    demo.toggle('Titles depend on the department', true, (on) => {
      dependent = on;
      rebuild();
    });
    rebuild();
  },
} satisfies Example;
