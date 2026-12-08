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
let scope = 'focused';
addSelect(
  'Scope',
  [
    ['focused', 'Focused row'],
    ['all', 'All rows'],
    ['female', 'Female rows'],
  ],
  (v) => (scope = v),
);
const company = addInput('New company', { value: 'Acme' }, () => {});
addButton('Apply mass update', () => {
  const ids =
    scope === 'focused'
      ? [e.active().id]
      : e.store
          .rows()
          .filter((r) => scope === 'all' || r.gender === 'female')
          .map((r) => r.id);
  const result = e.store.massUpdate(
    ids,
    { company: company.value },
    (r) => !r.active,
  );
  editLog.add(
    \`massUpdateApplied \${result.applied.length}, skipped \${result.skipped.join() || 'none'}\`,
  );
});
addButton('Undo mass update', () => e.store.undo());
`;

export default {
  featureId: 'GRID-A14-F53',
  title: 'Mass update from a form',
  description:
    'A form editor applies the entered field values to every row, to the filtered rows, or only to the selected rows in one action. Only fields the user changes are applied; a per-row skip condition can protect rows, and the result is one undoable transaction with a summary. This merges the mass update form and the multi-row edit panel ideas from the comparison.',
  expectedBehavior:
    'Changing a field in the form and applying updates the chosen rows; skipped rows are listed; undo reverts all of them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "openMassUpdate({ scope: 'all' | 'filtered' | 'selected', fields })",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'massUpdateSkip(row, changes)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'massUpdateApplied',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    let scope = 'focused';
    e.demo.select(
      'Scope',
      [
        ['focused', 'Focused row'],
        ['all', 'All rows'],
        ['female', 'Female rows'],
      ],
      (v) => (scope = v),
    );
    const company = e.demo.input('New company', { value: 'Acme' }, () => {});
    e.demo.button('Apply mass update', () => {
      const ids =
        scope === 'focused'
          ? [e.active().id]
          : e.store
              .rows()
              .filter((r) => scope === 'all' || r.gender === 'female')
              .map((r) => r.id);
      const result = e.store.massUpdate(
        ids,
        { company: company.value },
        (r) => !r.active,
      );
      e.log.add(
        `massUpdateApplied ${result.applied.length}, skipped ${result.skipped.join() || 'none'}`,
      );
    });
    e.demo.button('Undo mass update', () => e.store.undo());
  },
} satisfies Example;
