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
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
const blank = (id: string) => ({
  ...editRows(1)[0]!,
  id,
  name: '',
  company: '',
  age: 0,
  gender: '',
  email: '',
});
let n = 0;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: [...editRows(4), blank('entry-0')],
  fields: defaultFields,
  commit: (id, field, value) => {
    e.store.update(id, { [field]: value });
    if (id === \`entry-\${n}\` && value) {
      n += 1;
      e.store.add(blank(\`entry-\${n}\`));
      editLog.add('entryRowCommit');
    }
    return undefined;
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
const exported = addOutput('Exported rows', '4', 'Export');
addButton(
  'Count exported rows',
  () =>
    (exported.textContent = String(
      e.store.rows().filter((r) => r.name).length,
    )),
);
addButton('Type in entry row', () => e.start(\`entry-\${n}\`, 'name'));
`;

export default {
  featureId: 'GRID-A14-F42',
  title: 'Always-present entry row',
  description:
    'A blank entry row is always shown at the bottom (or top) of the grid; typing into it creates a new record and a fresh entry row appears. It can be sticky so it stays visible while scrolling, show hint text, and be prefilled with defaults or a template. Optionally the grid also keeps a number of spare empty rows and columns at the end for spreadsheet-like data entry. This merges the always-empty row with the sticky trailing add-row, spare rows and columns, always-visible add-new row and new-row template ideas from later parts.',
  expectedBehavior:
    'Typing in the entry row creates a record and a new entry row appears; spare rows remain empty and are not exported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'entryRow',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'position',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'sticky',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const blank = (id: string) => ({
      ...editRows(1)[0]!,
      id,
      name: '',
      company: '',
      age: 0,
      gender: '',
      email: '',
    });
    let n = 0;
    const e = mountEditDemo(target, {
      rows: [...editRows(4), blank('entry-0')],
      commit: (id, field, value) => {
        e.store.update(id, { [field]: value });
        if (id === `entry-${n}` && value) {
          n += 1;
          e.store.add(blank(`entry-${n}`));
          editLog.add('entryRowCommit');
        }
        return undefined;
      },
    });
    const exported = e.demo.output('Exported rows', '4', 'Export');
    e.demo.button(
      'Count exported rows',
      () =>
        (exported.textContent = String(
          e.store.rows().filter((r) => r.name).length,
        )),
    );
    e.demo.button('Type in entry row', () => e.start(`entry-${n}`, 'name'));
  },
} satisfies Example;
