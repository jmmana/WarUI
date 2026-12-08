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
const dialog = target.ownerDocument.createElement('dialog');
dialog.setAttribute('aria-label', 'Edit person');
dialog.className = 'wgd-editor';
target.append(dialog);
addButton('Open edit dialog', () => {
  const row = e.store.find(e.active().id)!;
  const inputs = e.fields.map((f) => {
    const input = target.ownerDocument.createElement('input');
    input.name = f.field;
    input.value = String(row[f.field]);
    input.setAttribute('aria-label', f.header);
    return input;
  });
  const button = (text: string, run: () => void) => {
    const b = target.ownerDocument.createElement('button');
    b.type = 'button';
    b.className = 'wgd-btn';
    b.textContent = text;
    b.addEventListener('click', () => {
      run();
      dialog.open = false;
    });
    return b;
  };
  dialog.replaceChildren(
    ...inputs,
    button('Save', () =>
      e.store.update(
        row.id,
        Object.fromEntries(
          inputs.map((i) => [
            i.name,
            i.name === 'age' ? Number(i.value) : i.value,
          ]),
        ),
      ),
    ),
    button('Cancel', () => {}),
  );
  dialog.open = true;
});
`;

export default {
  featureId: 'GRID-A14-F25',
  title: 'Modal Form Editing',
  description:
    'Edits a row in a dialog form generated from the column definitions. It uses the same editors and validators as the grid. This suits wide records, mobile screens, and fields that are hidden in the grid.',
  expectedBehavior:
    'Double-click or Enter opens the dialog with every field. The form reuses the column editors and validators. Save commits all the fields at once. Cancel or Escape discards them and returns focus to the row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'modal'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'openEditDialog(rowId)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'formLayout',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    const dialog = target.ownerDocument.createElement('dialog');
    dialog.setAttribute('aria-label', 'Edit person');
    dialog.className = 'wgd-editor';
    e.demo.root.append(dialog);
    e.demo.button('Open edit dialog', () => {
      const row = e.store.find(e.active().id)!;
      const inputs = e.fields.map((f) => {
        const input = target.ownerDocument.createElement('input');
        input.name = f.field;
        input.value = String(row[f.field]);
        input.setAttribute('aria-label', f.header);
        return input;
      });
      const button = (text: string, run: () => void) => {
        const b = target.ownerDocument.createElement('button');
        b.type = 'button';
        b.className = 'wgd-btn';
        b.textContent = text;
        b.addEventListener('click', () => {
          run();
          dialog.open = false;
        });
        return b;
      };
      dialog.replaceChildren(
        ...inputs,
        button('Save', () =>
          e.store.update(
            row.id,
            Object.fromEntries(
              inputs.map((i) => [
                i.name,
                i.name === 'age' ? Number(i.value) : i.value,
              ]),
            ),
          ),
        ),
        button('Cancel', () => {}),
      );
      dialog.open = true;
    });
  },
} satisfies Example;
