import type { Example } from '../../lib/examples.js';
import { resolveEditorType } from '@warlockcode/warui-core';
import {
  mountEditDemo,
  editRows,
  inputEditor,
  choiceEditor,
} from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createChoiceEditor,
  createInputEditor,
  defineWarGrid,
  resolveEditorType,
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
const auto = (value: unknown) => {
  const type = resolveEditorType(value);
  if (type === 'checkbox') return createChoiceEditor(['true', 'false']);
  return createInputEditor({ type }, (t) => ({
    ok: true,
    value: type === 'number' ? Number(t) : t,
  }));
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r, i) => ({
    ...r,
    value: [true, 42, '2025-03-01', 'text'][i % 4],
  })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'value',
      header: 'Mixed value',
      editor: (context) => auto(context.value)(context),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
for (const [id, kind] of [
  ['1', 'boolean'],
  ['2', 'number'],
  ['3', 'date'],
])
  addButton(\`Edit \${kind}\`, () => e.start(id!, 'value'));
`;

export default {
  featureId: 'GRID-A14-F57',
  title: 'Value-type adaptive editor',
  description:
    "An adaptive editor picks the built-in editor per cell based on the type of the cell's value (text, number, boolean, date, list), for columns that hold mixed types such as settings or properties grids. A resolver function can override the choice.",
  expectedBehavior:
    'Booleans open a checkbox, dates a date picker, numbers a number editor.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'auto'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorResolver(row, value)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const auto = (value: unknown) => {
      const type = resolveEditorType(value);
      if (type === 'checkbox') return choiceEditor(['true', 'false']);
      return inputEditor({ type }, (t) => ({
        ok: true,
        value: type === 'number' ? Number(t) : t,
      }));
    };
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({
        ...r,
        value: [true, 42, '2025-03-01', 'text'][i % 4],
      })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'value',
          header: 'Mixed value',
          editor: (context) => auto(context.value)(context),
        },
      ],
    });
    for (const [id, kind] of [
      ['1', 'boolean'],
      ['2', 'number'],
      ['3', 'date'],
    ])
      e.demo.button(`Edit ${kind}`, () => e.start(id!, 'value'));
  },
} satisfies Example;
