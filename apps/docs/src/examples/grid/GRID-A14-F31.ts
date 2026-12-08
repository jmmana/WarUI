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
let pending: { id: string; field: string; value: unknown } | undefined;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  commit: (id, field, value) => {
    pending = { id, field, value };
    editLog.add(\`cellEditRequest row \${id} \${field} = \${String(value)}\`);
    return undefined;
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first name', () => e.start('1', 'name'));
addButton('Accept request', () => {
  if (pending) e.store.update(pending.id, { [pending.field]: pending.value });
  pending = undefined;
});
addButton('Reject request', () => {
  if (pending) editLog.add('rejected: not allowed by the store');
  pending = undefined;
});
`;

export default {
  featureId: 'GRID-A14-F31',
  title: 'Controlled editing via edit requests',
  description:
    'In controlled edit mode the grid never mutates its own data on commit. It emits an edit-request event with row id, field, old and new value, and the application applies the change in its own store (Redux, signals, server) and passes new data back. The cell shows the edited value as pending until the new data arrives, or reverts if the app rejects it.',
  expectedBehavior:
    'Edits appear as pending, the log shows a request, then the value updates from the store; a rejection reverts the cell and shows the reason.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'controlled'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'cellEditRequest',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'pendingEditTimeout',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let pending: { id: string; field: string; value: unknown } | undefined;
    const e = mountEditDemo(target, {
      commit: (id, field, value) => {
        pending = { id, field, value };
        editLog.add(`cellEditRequest row ${id} ${field} = ${String(value)}`);
        return undefined;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'name'));
    e.demo.button('Accept request', () => {
      if (pending)
        e.store.update(pending.id, { [pending.field]: pending.value });
      pending = undefined;
    });
    e.demo.button('Reject request', () => {
      if (pending) e.log.add('rejected: not allowed by the store');
      pending = undefined;
    });
  },
} satisfies Example;
