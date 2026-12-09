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
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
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
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
let spanish = false;
addToggle('Spanish text', false, (on) => (spanish = on));
const dialog = target.ownerDocument.createElement('div');
dialog.setAttribute('role', 'alertdialog');
dialog.className = 'wgd-editor';
dialog.hidden = true;
warGrid.view!.element.append(dialog);
addButton('Delete row', () => {
  const row = e.store.find(e.active().id);
  if (!row) return;
  const text = target.ownerDocument.createElement('p');
  text.textContent = spanish
    ? \`¿Eliminar a \${row.name}?\`
    : \`Delete \${row.name}?\`;
  dialog.setAttribute('aria-label', text.textContent);
  const choice = (label: string, run: () => void) => {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = 'wgd-btn';
    button.textContent = label;
    button.addEventListener('click', () => {
      run();
      dialog.hidden = true;
    });
    return button;
  };
  dialog.replaceChildren(
    text,
    choice(spanish ? 'Cancelar' : 'Keep', () => {}),
    choice(spanish ? 'Eliminar' : 'Confirm', () => e.store.remove([row.id])),
  );
  dialog.hidden = false;
});
`;

export default {
  featureId: 'GRID-A14-F39',
  title: 'Delete confirmation dialog',
  description:
    'Before a row is removed, the grid shows a built-in confirmation dialog with localizable title, message and button texts. Apps can supply their own message per row or replace the dialog with their own async confirm function.',
  expectedBehavior:
    'Deleting opens a dialog naming the row(s); cancel keeps them; confirm deletes them; text changes with the locale.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'confirmDelete',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'title',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'message(rows)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    let spanish = false;
    e.demo.toggle('Spanish text', false, (on) => (spanish = on));
    const dialog = target.ownerDocument.createElement('div');
    dialog.setAttribute('role', 'alertdialog');
    dialog.className = 'wgd-editor';
    dialog.hidden = true;
    e.demo.view.element.append(dialog);
    e.demo.button('Delete row', () => {
      const row = e.store.find(e.active().id);
      if (!row) return;
      const text = target.ownerDocument.createElement('p');
      text.textContent = spanish
        ? `¿Eliminar a ${row.name}?`
        : `Delete ${row.name}?`;
      dialog.setAttribute('aria-label', text.textContent);
      const choice = (label: string, run: () => void) => {
        const button = target.ownerDocument.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
        button.textContent = label;
        button.addEventListener('click', () => {
          run();
          dialog.hidden = true;
        });
        return button;
      };
      dialog.replaceChildren(
        text,
        choice(spanish ? 'Cancelar' : 'Keep', () => {}),
        choice(spanish ? 'Eliminar' : 'Confirm', () =>
          e.store.remove([row.id]),
        ),
      );
      dialog.hidden = false;
    });
  },
} satisfies Example;
