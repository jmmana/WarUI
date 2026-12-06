import {
  createBooleanEditor,
  createGrid,
  type BooleanEditor,
  type GridApi,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { createBooleanEditor } from '@warlockcode/warui-core';

const editor = createBooleanEditor(grid, {
  columns: [
    { id: 'enabled', editor: 'switch', trueValue: 'Y', falseValue: 'N' },
    { id: 'beta', editor: 'checkbox', triState: true },
  ],
  singleClickToggle: false,
  onCellValueChanged: (event) => console.log(event),
});
cell.addEventListener('keydown', (event) => editor.handleKey(event, rowId, 'enabled'));`;

interface Flag {
  id: string;
  name: string;
  enabled: unknown;
  beta: unknown;
}

const names = [
  'Dark mode',
  'Beta banner',
  'Export',
  'Search',
  'Audit log',
  'Webhooks',
];

export default {
  featureId: 'GRID-A14-F07',
  title: 'Checkbox and switch editor',
  description:
    'Boolean cells toggle directly with Space or a click, with an optional tri-state and custom stored values.',
  expectedBehavior:
    'Space toggles the focused cell. A click toggles when single click is on. Tri-state cycles true, false and null. Custom values are stored instead of booleans.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createBooleanEditor',
      description: 'Creates a boolean editor over a grid.',
      type: '(api, options) => BooleanEditor',
    },
    {
      kind: 'Property',
      name: 'editorParams.triState',
      description: 'Adds the indeterminate (null) state.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'editorParams.trueValue',
      description: 'Stored value for checked.',
      type: 'unknown',
    },
    {
      kind: 'Property',
      name: 'singleClickToggle',
      description: 'A click toggles the value.',
      type: 'boolean',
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
    let kind: 'checkbox' | 'switch' = 'switch';
    let tri = false;
    let single = false;
    let yes = '';
    let no = '';
    let grid: GridApi<Flag> | undefined;
    let editor: BooleanEditor;
    const headers: Record<string, string> = {
      enabled: 'Enabled',
      beta: 'Beta',
    };

    const build = (): GridApi<Flag> => {
      const tv = yes && no ? yes : true;
      const fv = yes && no ? no : false;
      const next = createGrid<Flag>({
        batching: 'sync',
        getRowId: (r) => r.id,
        rows: names.map((name, i) => ({
          id: String(i + 1),
          name,
          enabled: i % 3 !== 2 ? tv : fv,
          beta: i % 3 === 0 ? true : i % 3 === 1 ? false : null,
        })),
        columns: [
          { id: 'name', field: 'name', header: 'Flag' },
          { id: 'enabled', field: 'enabled', header: 'Enabled' },
          { id: 'beta', field: 'beta', header: 'Beta' },
        ],
      });
      editor = createBooleanEditor(next, {
        singleClickToggle: single,
        columns: [
          {
            id: 'enabled',
            editor: kind,
            triState: tri && kind === 'checkbox',
            trueValue: tv,
            falseValue: fv,
          },
          { id: 'beta', editor: 'checkbox', triState: true },
        ],
        onCellValueChanged(e) {
          const flag = next.getRowNode(e.rowId)?.data.name ?? e.rowId;
          last.value = `${flag}, ${headers[e.columnId]}: ${String(e.oldValue)} → ${String(e.newValue)}`;
        },
        onAnnounce(text) {
          announce.value = text;
        },
      });
      return next;
    };

    const demo = mountGridDemo<Flag>(target, {
      grid: (grid = undefined as never) as never,
      label: 'Feature flags',
      selection: 'none',
      height: 280,
      data: [],
      columns: [{ id: 'name', field: 'name', header: 'Flag' }],
    });
    const last = demo.output('Last change', 'No change yet', 'Boolean editor');
    const announce = demo.output('Announcement', '', 'Boolean editor');
    const editors = demo.box('Flag editors');
    const list = doc.createElement('div');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Flag editors');
    list.style.cssText = 'display:grid;gap:6px';
    editors.append(list);

    const paint = () => {
      if (!grid) return;
      for (const el of list.querySelectorAll<HTMLElement>('[data-row]')) {
        const rowId = el.dataset.row as string;
        const col = el.dataset.col as string;
        const aria = editor.getAria(rowId, col);
        el.setAttribute('role', aria.role);
        el.setAttribute('aria-checked', aria['aria-checked']);
        const state = aria['aria-checked'];
        el.textContent = state === 'true' ? '✓' : state === 'mixed' ? '–' : '✗';
        if (col === 'enabled') {
          const v = grid.getCellValue(grid.getRowNode(rowId)!.data, col);
          el.textContent += ` ${String(v)}`;
        }
      }
      demo.refresh();
    };
    const move = (el: HTMLElement, step: number) => {
      const all = [
        ...list.querySelectorAll<HTMLElement>(`[data-col="${el.dataset.col}"]`),
      ];
      all[all.indexOf(el) + step]?.focus();
    };
    const rebuild = () => {
      const previous = grid;
      grid = build();
      demo.setGrid(grid);
      previous?.dispose();
      list.replaceChildren();
      for (const name of names) {
        const i = names.indexOf(name) + 1;
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;align-items:center';
        const label = doc.createElement('span');
        label.textContent = name;
        label.style.minWidth = '110px';
        row.append(label);
        for (const col of ['enabled', 'beta']) {
          const el = doc.createElement('div');
          el.dataset.row = String(i);
          el.dataset.col = col;
          el.tabIndex = 0;
          el.setAttribute('aria-label', `${headers[col]}: ${name}`);
          el.style.cssText =
            'min-width:64px;padding:2px 8px;border:1px solid currentColor;border-radius:4px;cursor:pointer;text-align:center';
          el.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              move(el, 1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              move(el, -1);
            } else if (editor.handleKey(event, String(i), col)) paint();
          });
          el.addEventListener('click', (event) => {
            if (editor.click(String(i), col, event)) paint();
          });
          row.append(el);
        }
        list.append(row);
      }
      paint();
    };

    demo.select(
      'Editor',
      [
        ['switch', 'Switch'],
        ['checkbox', 'Checkbox'],
      ],
      (v) => {
        kind = v === 'checkbox' ? 'checkbox' : 'switch';
        rebuild();
      },
      'switch',
    );
    demo.toggle('Tri-state', false, (on) => {
      tri = on;
      rebuild();
    });
    demo.toggle('Toggle on single click', false, (on) => {
      single = on;
      editor.setSingleClickToggle(on);
    });
    demo.input('True value', { placeholder: 'Y' }, (v) => {
      yes = v;
      rebuild();
    });
    demo.input('False value', { placeholder: 'N' }, (v) => {
      no = v;
      rebuild();
    });
    rebuild();
  },
} satisfies Example;
