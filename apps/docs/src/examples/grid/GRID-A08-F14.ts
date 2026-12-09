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
const panel = target.appendChild(document.createElement('div'));
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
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
target.append(warGrid, panel);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns(),
  getRowId: (row) => String(row.id),
});
let search = '';
const list = addBox('Chooser');
const rows = target.ownerDocument.createElement('div');
addInput('Search columns', { type: 'search' }, (text) => {
  search = text;
  c.render();
});
addButton('Show all found', () =>
  c.layout.setVisible(
    c.layout.chooserItems(search).map((x) => x.id),
    true,
    'chooser',
  ),
);
addButton('Hide all found', () =>
  c.layout.setVisible(
    c.layout.chooserItems(search).map((x) => x.id),
    false,
    'chooser',
  ),
);
list.append(rows);
c.after(() =>
  rows.replaceChildren(
    ...c.layout.chooserItems(search).map((x) => {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'wgd-btn';
      button.textContent = \`Move \${x.header} up\`;
      button.addEventListener('click', () =>
        c.layout.move(
          x.id,
          c.layout.all().findIndex((y) => y.id === x.id) - 1,
          'chooser',
        ),
      );
      return button;
    }),
  ),
);
`;

export default {
  featureId: 'GRID-A08-F14',
  title: 'Column Chooser Search, Bulk Actions and Reorder',
  description:
    'The chooser panel adds a filter box, select-all and reset actions, and drag or keyboard reordering inside the list. This makes managing wide grids with dozens of columns efficient.',
  expectedBehavior:
    'Search filters the list with case- and diacritic-insensitive matching on the label. The select-all checkbox acts only on the filtered results and shows an indeterminate state when some are selected. Reordering in the list moves the grid columns. Reset restores the initial definition state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.search',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.bulkActions',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.allowReorder',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target);
    let search = '';
    const list = c.demo.box('Chooser');
    const rows = target.ownerDocument.createElement('div');
    c.demo.input('Search columns', { type: 'search' }, (text) => {
      search = text;
      c.render();
    });
    c.demo.button('Show all found', () =>
      c.layout.setVisible(
        c.layout.chooserItems(search).map((x) => x.id),
        true,
        'chooser',
      ),
    );
    c.demo.button('Hide all found', () =>
      c.layout.setVisible(
        c.layout.chooserItems(search).map((x) => x.id),
        false,
        'chooser',
      ),
    );
    list.append(rows);
    c.after(() =>
      rows.replaceChildren(
        ...c.layout.chooserItems(search).map((x) => {
          const button = target.ownerDocument.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `Move ${x.header} up`;
          button.addEventListener('click', () =>
            c.layout.move(
              x.id,
              c.layout.all().findIndex((y) => y.id === x.id) - 1,
              'chooser',
            ),
          );
          return button;
        }),
      ),
    );
  },
} satisfies Example;
