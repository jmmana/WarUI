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
let mode = 'both';
const approved = new Set<string>();
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  store: {
    isEditable: (row, field) => field !== 'email' && !approved.has(row.id),
  },
  cellClass: (row, field, store) => {
    const on = store.editable(row.id, field);
    if (on && (mode === 'editable' || mode === 'both')) return 'is-editable';
    return !on && (mode === 'readonly' || mode === 'both') ? 'is-readonly' : '';
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addSelect(
  'Highlight',
  [
    ['both', 'Both'],
    ['editable', 'Editable'],
    ['readonly', 'Read only'],
    ['none', 'None'],
  ],
  (v) => {
    mode = v;
    e.redraw();
  },
);
addButton('Approve focused row', () => {
  approved.add(e.active().id);
  e.redraw();
});
`;

export default {
  featureId: 'GRID-A14-F60',
  title: 'Highlight editable versus read-only cells',
  description:
    "Style variants tint editable cells, read-only cells, or both, so users can see where they can type before entering edit mode. The tint follows the per-cell read-only rules and updates when a row's state changes.",
  expectedBehavior:
    'Editable cells get a soft background and read-only cells another; approving a row switches its cells to read-only tint.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'editableHighlight',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: '--war-cell-editable-bg',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: '--war-cell-readonly-bg',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let mode = 'both';
    const approved = new Set<string>();
    const e = mountEditDemo(target, {
      store: {
        isEditable: (row, field) => field !== 'email' && !approved.has(row.id),
      },
      cellClass: (row, field, store) => {
        const on = store.editable(row.id, field);
        if (on && (mode === 'editable' || mode === 'both'))
          return 'is-editable';
        return !on && (mode === 'readonly' || mode === 'both')
          ? 'is-readonly'
          : '';
      },
    });
    e.demo.select(
      'Highlight',
      [
        ['both', 'Both'],
        ['editable', 'Editable'],
        ['readonly', 'Read only'],
        ['none', 'None'],
      ],
      (v) => {
        mode = v;
        e.redraw();
      },
    );
    e.demo.button('Approve focused row', () => {
      approved.add(e.active().id);
      e.redraw();
    });
  },
} satisfies Example;
