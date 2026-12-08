import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachColumnLayout,
  defineWarGrid,
  type ColumnDef,
  type LayoutColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

function createPeople(count = 500, firstId = 0) {
  const names = [
    'Ada Abbott',
    'Bruno Castillo',
    'Carmen Moreno',
    'Diego Pinto',
    'Elena Tanaka',
    'Farid Okafor',
  ];
  const companies = [
    'Acme Labs',
    'Brightwave',
    'Cobalt Systems',
    'Dunmore',
    'Evergreen Co',
  ];
  return Array.from({ length: count }, (_, i) => i + firstId).map((id) => ({
    id,
    name: names[id % names.length]!,
    age: 20 + ((id * 7) % 41),
    gender: id % 2 ? 'male' : 'female',
    company: companies[(id * 3) % companies.length]!,
    registered: \`20\${10 + (id % 16)}-0\${1 + (id % 9)}-1\${id % 10}\`,
    email: \`person\${id}@example.com\`,
    phone: \`+1 555 \${String(1000 + id)}\`,
    address: \`\${100 + id} Harbor Street\`,
    balance: ((id * 7919) % 400000) / 100,
    active: id % 3 !== 0,
  }));
}
const peopleColumns: ColumnDef<any>[] = [
  'id',
  'name',
  'age',
  'gender',
  'company',
  'registered',
  'email',
  'phone',
  'address',
  'balance',
  'active',
].map((id) => ({
  id,
  field: id,
  header: id[0]!.toUpperCase() + id.slice(1),
  width: id === 'address' || id === 'email' ? 240 : 130,
}));
const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header!,
    width: c.width!,
    ...overrides[c.id],
  }));
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const addPicker = (label: string, onChange: (id: string) => void = () => {}) =>
  addSelect(
    label,
    c.layout.all().map((column) => [column.id, column.header] as const),
    onChange,
    'name',
  );
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
const sticky = new Map<string, 'left' | 'right'>();
const apply = () => {
  for (const [id, side] of sticky) {
    const col = c.layout.visible().findIndex((x) => x.id === id);
    c.gridElement
      .querySelectorAll<HTMLElement>(\`[data-col="\${col}"]\`)
      .forEach((cell) => {
        cell.classList.add('pinned', \`pinned-\${side}\`);
        cell.style[side === 'left' ? 'insetInlineStart' : 'insetInlineEnd'] =
          '0px';
      });
  }
};
const column = addPicker('Column');
addSelect(
  'Sticky edge',
  [
    ['', 'None'],
    ['left', 'Left'],
    ['right', 'Right'],
  ],
  (side) => {
    if (side) sticky.set(column.value, side as 'left');
    else sticky.delete(column.value);
    c.render();
  },
);
c.after(apply);
c.gridElement.addEventListener('scroll', () => requestAnimationFrame(apply));
`;

export default {
  featureId: 'GRID-A08-F33',
  title: 'Edge-sticky columns',
  description:
    'A managed column can dock to a specified inline edge once scrolled to that boundary. This column management control configures the temporary docking behavior from A06.',
  expectedBehavior:
    'The selected column docks only once its natural position crosses the chosen edge.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnStickyEdge',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'setColumnSticky()',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'onColumnStickyChange',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    const sticky = new Map<string, 'left' | 'right'>();
    const apply = () => {
      for (const [id, side] of sticky) {
        const col = c.layout.visible().findIndex((x) => x.id === id);
        c.gridEl
          .querySelectorAll<HTMLElement>(`[data-col="${col}"]`)
          .forEach((cell) => {
            cell.classList.add('pinned', `pinned-${side}`);
            cell.style[
              side === 'left' ? 'insetInlineStart' : 'insetInlineEnd'
            ] = '0px';
          });
      }
    };
    const column = c.picker('Column');
    c.demo.select(
      'Sticky edge',
      [
        ['', 'None'],
        ['left', 'Left'],
        ['right', 'Right'],
      ],
      (side) => {
        if (side) sticky.set(column.value, side as 'left');
        else sticky.delete(column.value);
        c.render();
      },
    );
    c.after(apply);
    c.gridEl.addEventListener('scroll', () => requestAnimationFrame(apply));
  },
} satisfies Example;
