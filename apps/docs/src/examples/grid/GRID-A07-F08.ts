import {
  createEnumColumn,
  createGrid,
  type ColumnDef,
  type EnumColorToken,
  type EnumDisplayMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const status = createEnumColumn({
  type: 'enum',
  options: [
    { value: 'BACKLOG', label: 'Backlog' },
    { value: 'IN_PROG', label: 'In progress', color: 'accent' },
  ],
  enumDisplay: 'badge',
  sortByOptionOrder: true,
  unknownValue: 'raw',
});
status.renderCell(cell, 'IN_PROG');`;

interface Issue {
  id: number;
  title: string;
  assignee: string;
  status: string;
}

const base: Issue[] = [
  {
    id: 1,
    title: 'Fix login redirect',
    assignee: 'Ada Abbott',
    status: 'DONE',
  },
  {
    id: 2,
    title: 'Dark theme contrast',
    assignee: 'Bruno Pinto',
    status: 'IN_PROG',
  },
  {
    id: 3,
    title: 'Export to CSV',
    assignee: 'Carmen Ulloa',
    status: 'BACKLOG',
  },
  {
    id: 4,
    title: 'Keyboard navigation',
    assignee: 'Diego Moreno',
    status: 'REVIEW',
  },
  { id: 5, title: 'Pagination bar', assignee: 'Elena Tanaka', status: 'TODO' },
];

const statuses: readonly [string, string, EnumColorToken, string][] = [
  ['BACKLOG', 'Backlog', 'neutral', '○'],
  ['TODO', 'To do', 'info', '◔'],
  ['IN_PROG', 'In progress', 'accent', '◑'],
  ['REVIEW', 'In review', 'warning', '◕'],
  ['DONE', 'Done', 'success', '●'],
];

export default {
  featureId: 'GRID-A07-F08',
  title: 'Enum column type',
  description:
    'Maps stored status codes to labels, colors and icons, with badge, dot or text display and optional option-order sorting.',
  expectedBehavior:
    'Badges show labels with theme colors. Sorting follows the workflow order when enabled. An unknown code renders the raw code with an unknown style.',
  controls: [],
  api: [
    { kind: 'Option', name: 'type', description: "Set to 'enum'." },
    {
      kind: 'Option',
      name: 'options',
      description: 'Array of { value, label, color?, icon? } or a Record.',
    },
    {
      kind: 'Option',
      name: 'enumDisplay',
      description: "'text', 'badge' or 'dot'.",
    },
    {
      kind: 'Option',
      name: 'sortByOptionOrder',
      description: 'Sort in declared order, unknown values last.',
    },
    {
      kind: 'Option',
      name: 'unknownValue',
      description: "'raw', 'blank' or a function for unknown codes.",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let scheme = 'status';
    let byOrder = false;
    let unknown = false;
    const buildOptions = () =>
      statuses.map(([value, label, color, icon]) => ({
        value,
        label,
        icon,
        color: scheme === 'status' ? color : ('neutral' as EnumColorToken),
      }));
    const col = createEnumColumn({
      options: buildOptions(),
      enumDisplay: 'badge',
    });

    const build = () => {
      const rows: Issue[] = unknown
        ? [
            ...base,
            {
              id: 6,
              title: 'Legacy import',
              assignee: 'Felix Zamora',
              status: 'ARCHIVED',
            },
          ]
        : base;
      const columns: ColumnDef<Issue>[] = [
        { id: 'id', field: 'id', header: 'Id', width: 64 },
        { id: 'title', field: 'title', header: 'Title', width: 220 },
        {
          id: 'status',
          header: 'Status',
          width: 160,
          valueGetter: (row) => col.getSortKey(row.status),
          valueFormatter: (_value, row) => col.getText(row.status),
        },
        { id: 'assignee', field: 'assignee', header: 'Assignee', width: 180 },
      ];
      return createGrid<Issue>({
        rows,
        columns,
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      });
    };

    const demo = mountGridDemo<Issue>(target, {
      grid: build(),
      label: 'Issues',
      height: 280,
      editable: [],
    });
    const box = demo.box('Rendered statuses');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Status cells');
    list.style.cssText =
      'display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0';
    box.append(list);

    const paint = () => {
      const codes = [
        ...statuses.map((s) => s[0]),
        ...(unknown ? ['ARCHIVED'] : []),
      ];
      list.replaceChildren(
        ...codes.map((code) => {
          const li = doc.createElement('li');
          col.renderCell(li, code);
          return li;
        }),
      );
    };
    const rebuild = () => {
      col.setOptions(buildOptions());
      col.setSortByOptionOrder(byOrder);
      const old = demo.grid;
      demo.setGrid(build());
      old.dispose();
      paint();
    };
    demo.select(
      'Display',
      [
        ['text', 'Text'],
        ['badge', 'Badge'],
        ['dot', 'Dot'],
      ],
      (value) => {
        col.setDisplay(value as EnumDisplayMode);
        paint();
      },
      'badge',
    );
    demo.toggle('Sort by option order', false, (on) => {
      byOrder = on;
      rebuild();
    });
    demo.toggle('Inject unknown code row', false, (on) => {
      unknown = on;
      rebuild();
    });
    demo.select(
      'Color scheme',
      [
        ['status', 'Status colors'],
        ['neutral', 'Neutral'],
      ],
      (value) => {
        scheme = value;
        rebuild();
      },
      'status',
    );
    paint();
  },
} satisfies Example;
