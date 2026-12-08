import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';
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
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
const form = addBox('Row editor');
let inputs: HTMLInputElement[] = [];
const cancel = () => {
  inputs = [];
  form.querySelectorAll('label').forEach((l) => l.remove());
};
addButton('Edit row', () => {
  cancel();
  const row = e.store.find(e.active().id)!;
  inputs = ['name', 'company', 'email'].map((field) => {
    const label = target.ownerDocument.createElement('label');
    const input = target.ownerDocument.createElement('input');
    input.name = field;
    input.value = String(row[field]);
    input.dataset.id = row.id;
    label.append(\`\${field} \`, input);
    form.append(label);
    return input;
  });
});
addButton('Save row', () => {
  if (!inputs[0]) return;
  const patch = Object.fromEntries(inputs.map((i) => [i.name, i.value]));
  editLog.add(
    \`saved \${e.store.update(inputs[0].dataset.id!, patch).changes.length} fields\`,
  );
  cancel();
});
addButton('Cancel row edit', cancel);
`;

export default {
  featureId: 'GRID-A14-F21',
  title: 'Full-Row Edit Mode',
  description:
    'Opens editors in every editable cell of a row at the same time, with Save and Cancel actions for the whole row. Row-level validation runs before saving. This suits records whose fields depend on each other.',
  expectedBehavior:
    "Clicking Edit or pressing Enter opens all editable cells in the row. Tab moves between the row's editors. Save validates the row and writes all the changes in one operation. Cancel reverts every field.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'row'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'startRowEdit(rowId)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'saveRow(rowId)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    const form = e.demo.box('Row editor');
    let inputs: HTMLInputElement[] = [];
    const cancel = () => {
      inputs = [];
      form.querySelectorAll('label').forEach((l) => l.remove());
    };
    e.demo.button('Edit row', () => {
      cancel();
      const row = e.store.find(e.active().id)!;
      inputs = ['name', 'company', 'email'].map((field) => {
        const label = target.ownerDocument.createElement('label');
        const input = target.ownerDocument.createElement('input');
        input.name = field;
        input.value = String(row[field]);
        input.dataset.id = row.id;
        label.append(`${field} `, input);
        form.append(label);
        return input;
      });
    });
    e.demo.button('Save row', () => {
      if (!inputs[0]) return;
      const patch = Object.fromEntries(inputs.map((i) => [i.name, i.value]));
      e.log.add(
        `saved ${e.store.update(inputs[0].dataset.id!, patch).changes.length} fields`,
      );
      cancel();
    });
    e.demo.button('Cancel row edit', cancel);
  },
} satisfies Example;
