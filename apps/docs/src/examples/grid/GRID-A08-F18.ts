import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';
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
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({ id: { lockVisible: true, lockPinned: true } }),
  getRowId: (row) => String(row.id),
});
const open = (id: string) =>
  c.menu(
    \`\${c.layout.get(id).header} menu\`,
    c.layout.menuItems(id).map((item) => ({
      label: item.label,
      disabled: item.disabled,
      run: () => {
        if (item.id === 'pinLeft') c.layout.pin(id, 'left', 'menu');
        if (item.id === 'pinRight') c.layout.pin(id, 'right', 'menu');
        if (item.id === 'unpin') c.layout.pin(id, null, 'menu');
        if (item.id === 'autosize') c.layout.autosize([id], c.textWidth);
        if (item.id === 'autosizeAll')
          c.layout.autosize(
            c.layout.visible().map((x) => x.id),
            c.textWidth,
          );
        if (item.id === 'hide') c.layout.setVisible([id], false, 'menu');
        if (item.id === 'reset') c.layout.reset();
        if (item.id === 'choose')
          c.layout.setVisible(
            c.layout.all().map((x) => x.id),
            true,
            'menu',
          );
      },
    })),
  );
c.gridElement.addEventListener('contextmenu', (event) => {
  const id = c.header(event);
  if (!id) return;
  event.preventDefault();
  open(id);
});
const column = addPicker('Column');
addButton('Open header menu', () => open(column.value));
`;

export default {
  featureId: 'GRID-A08-F18',
  title: 'Header Context Menu',
  description:
    'Each header has a built-in menu, opened by a menu button, right-click or keyboard. It offers common actions: pin left or right, autosize, hide, reset and open the chooser. All column management becomes discoverable from one place.',
  expectedBehavior:
    "The menu opens next to the header with the items Pin (submenu), Autosize this column, Autosize all, Hide column, Choose columns and Reset columns. Disabled items reflect the column's locks. Selecting an item performs the action and closes the menu.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.headerMenu',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'columnDef.suppressHeaderMenu',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'api.openHeaderMenu(columnId)',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({ id: { lockVisible: true, lockPinned: true } }),
    });
    const open = (id: string) =>
      c.menu(
        `${c.layout.get(id).header} menu`,
        c.layout.menuItems(id).map((item) => ({
          label: item.label,
          disabled: item.disabled,
          run: () => {
            if (item.id === 'pinLeft') c.layout.pin(id, 'left', 'menu');
            if (item.id === 'pinRight') c.layout.pin(id, 'right', 'menu');
            if (item.id === 'unpin') c.layout.pin(id, null, 'menu');
            if (item.id === 'autosize') c.layout.autosize([id], c.textWidth);
            if (item.id === 'autosizeAll')
              c.layout.autosize(
                c.layout.visible().map((x) => x.id),
                c.textWidth,
              );
            if (item.id === 'hide') c.layout.setVisible([id], false, 'menu');
            if (item.id === 'reset') c.layout.reset();
            if (item.id === 'choose')
              c.layout.setVisible(
                c.layout.all().map((x) => x.id),
                true,
                'menu',
              );
          },
        })),
      );
    c.gridEl.addEventListener('contextmenu', (event) => {
      const id = c.header(event);
      if (!id) return;
      event.preventDefault();
      open(id);
    });
    const column = c.picker('Column');
    c.demo.button('Open header menu', () => open(column.value));
  },
} satisfies Example;
