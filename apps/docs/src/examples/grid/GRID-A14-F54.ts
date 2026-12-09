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
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
const name = addInput('Name for the copy', {}, () => {});
let draft: ReturnType<typeof e.store.clone> | undefined;
addButton('Clone focused row', () => {
  draft = e.store.clone(e.active().id, ['email']);
  name.value = String(draft.name);
});
addButton('Save clone', () => {
  if (!draft) return;
  editLog.add(
    \`rowCloned \${e.store.add({ ...draft, name: name.value, email: '' }, 0).id}\`,
  );
  draft = undefined;
});
`;

export default {
  featureId: 'GRID-A14-F54',
  title: 'Clone a row into a prefilled form',
  description:
    "A clone command opens the form editor prefilled with an existing row's values; the user adjusts them and saves the result as a new row. Fields that must not be copied (ids, timestamps) are cleared by configuration.",
  expectedBehavior:
    'The form opens with copied values; saving adds a new row; the original stays unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'cloneRow(id, { exclude })',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'cloneExcludeFields',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'rowCloned',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    const name = e.demo.input('Name for the copy', {}, () => {});
    let draft: ReturnType<typeof e.store.clone> | undefined;
    e.demo.button('Clone focused row', () => {
      draft = e.store.clone(e.active().id, ['email']);
      name.value = String(draft.name);
    });
    e.demo.button('Save clone', () => {
      if (!draft) return;
      e.log.add(
        `rowCloned ${e.store.add({ ...draft, name: name.value, email: '' }, 0).id}`,
      );
      draft = undefined;
    });
  },
} satisfies Example;
