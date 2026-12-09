import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  type EditField,
  type EditRow,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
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
const editRows = (count = 60): EditRow[] =>
  createPeople(count).map((p) => ({ ...p, id: String(p.id) }));
const defaultFields: EditField[] = [
  { field: 'name', header: 'Name', width: 180 },
  { field: 'company', header: 'Company', width: 170 },
  {
    field: 'age',
    header: 'Age',
    width: 90,
    editor: createInputEditor({ type: 'number' }, (text) => ({
      ok: true,
      value: Number(text),
    })),
  },
  { field: 'gender', header: 'Gender', width: 110 },
  { field: 'email', header: 'Email', width: 260 },
];
const toolbar = target.appendChild(document.createElement('div'));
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
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(5),
  fields: defaultFields,
  keepEditing: () => true,
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
warGrid.view!.element.addEventListener(
  'keydown',
  (event) => {
    const open = e.editing();
    const rows = e.store.rows();
    if (event.key !== 'Tab' || event.shiftKey || !open) return;
    if (open.id !== rows.at(-1)!.id || open.field !== e.fields.at(-1)!.field)
      return;
    event.preventDefault();
    event.stopPropagation();
    e.commit();
    const row = e.store.add({
      name: '',
      company: '',
      age: 18,
      gender: '',
      email: '',
    });
    e.start(row.id, 'name');
  },
  true,
);
addButton('Edit last cell', () => e.start(e.store.rows().at(-1)!.id, 'email'));
`;

export default {
  featureId: 'GRID-A14-F35',
  title: 'Auto-append row when tabbing past the end',
  description:
    'When the user presses Tab on the last editable cell of the last row, or Enter in the last row, the grid creates a new record (optionally prefilled with defaults or values from the previous row) and starts editing its first editable cell. If the new row is left untouched it is discarded. This also covers the "new row on Tab past last cell" idea listed in a later part.',
  expectedBehavior:
    'Tabbing out of the last cell adds a row and focuses it; leaving it empty and moving away removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'addRowOnTabAtEnd',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'addRowOnEnterAtEnd',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'newRowDefaults',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows(5),
      keepEditing: () => true,
    });
    e.demo.view.element.addEventListener(
      'keydown',
      (event) => {
        const open = e.editing();
        const rows = e.store.rows();
        if (event.key !== 'Tab' || event.shiftKey || !open) return;
        if (
          open.id !== rows.at(-1)!.id ||
          open.field !== e.fields.at(-1)!.field
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        e.commit();
        const row = e.store.add({
          name: '',
          company: '',
          age: 18,
          gender: '',
          email: '',
        });
        e.start(row.id, 'name');
      },
      true,
    );
    e.demo.button('Edit last cell', () =>
      e.start(e.store.rows().at(-1)!.id, 'email'),
    );
  },
} satisfies Example;
