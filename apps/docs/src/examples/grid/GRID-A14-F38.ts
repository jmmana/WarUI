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
let where = 'first';
addSelect(
  'New row position',
  [
    ['first', 'First'],
    ['last', 'Last'],
    ['viewport', 'Top of viewport'],
  ],
  (v) => (where = v),
);
addButton('Add row', () => {
  const top = Math.floor(e.gridElement.scrollTop / 34);
  const index =
    where === 'first' ? 0 : where === 'last' ? e.store.rows().length : top;
  const row = e.store.add(
    { name: 'New person', company: '', age: 18, gender: '', email: '' },
    index,
  );
  warGrid.view!.scrollToRow(index);
  editLog.add(\`added \${row.id} at \${index + 1}\`);
});
`;

export default {
  featureId: 'GRID-A14-F38',
  title: 'Configurable new-row insert position',
  description:
    'New rows can be placed first or last in the data, at the top or bottom of the current page, or at the top or bottom of the viewport. Placement is a display rule: the grid scrolls to and focuses the new row, while sorting is suspended for that row until it is saved. This also covers the page-aware placement ideas listed in later parts.',
  expectedBehavior:
    'The new row appears in the chosen place, focused and highlighted; overflow rows move to the next page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'newRowPosition',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'addRow(data, { position })',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    let where = 'first';
    e.demo.select(
      'New row position',
      [
        ['first', 'First'],
        ['last', 'Last'],
        ['viewport', 'Top of viewport'],
      ],
      (v) => (where = v),
    );
    e.demo.button('Add row', () => {
      const top = Math.floor(e.gridEl.scrollTop / 34);
      const index =
        where === 'first' ? 0 : where === 'last' ? e.store.rows().length : top;
      const row = e.store.add(
        { name: 'New person', company: '', age: 18, gender: '', email: '' },
        index,
      );
      e.demo.view.scrollToRow(index);
      e.log.add(`added ${row.id} at ${index + 1}`);
    });
  },
} satisfies Example;
