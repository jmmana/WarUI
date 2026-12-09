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
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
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
const payload = addCode('Batch payload');
let fail = false;
addToggle('Server rejects row 1', false, (on) => (fail = on));
addButton(
  'Show batch',
  () => (payload.textContent = JSON.stringify(e.store.getBatch(), null, 1)),
);
addButton('Save all', () => {
  void e.store
    .saveAll(async () => (fail ? ['1'] : []))
    .then((failed) => editLog.add(\`saved; failed: \${failed.join() || 'none'}\`));
});
addButton('Discard all', () => e.store.discard());
`;

export default {
  featureId: 'GRID-A14-F24',
  title: 'Batch Edit Mode',
  description:
    'Collects adds, updates and deletes locally and sends them in one Save All action, with a summary and a Discard option. This reduces server calls and lets users review their work before submitting it.',
  expectedBehavior:
    'Changes build up with dirty markers. Save All sends one payload grouped into added, updated and deleted. On a partial failure, the rows that failed stay dirty with error messages, and the rows that succeeded are accepted.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'batch'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'saveAll(handler)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'discardAll()',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    const payload = e.demo.code('Batch payload');
    let fail = false;
    e.demo.toggle('Server rejects row 1', false, (on) => (fail = on));
    e.demo.button(
      'Show batch',
      () => (payload.textContent = JSON.stringify(e.store.getBatch(), null, 1)),
    );
    e.demo.button('Save all', () => {
      void e.store
        .saveAll(async () => (fail ? ['1'] : []))
        .then((failed) =>
          e.log.add(`saved; failed: ${failed.join() || 'none'}`),
        );
    });
    e.demo.button('Discard all', () => e.store.discard());
  },
} satisfies Example;
