import type { Example } from '../../lib/examples.js';
import { editOptionsFromValues } from '@warlockcode/warui-core';
import { mountEditDemo, choiceEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createChoiceEditor,
  defineWarGrid,
  editOptionsFromValues,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'company',
      header: 'Company',
      width: 220,
      editor: (context) =>
        createChoiceEditor(
          editOptionsFromValues(e.store.rows(), 'company').map((o) => o.value),
        )(context),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Add a new company', () =>
  e.store.update('2', { company: \`Newco \${editLog.size + 1}\` }),
);
addButton('Edit first company', () => e.start('1', 'company'));
`;

export default {
  featureId: 'GRID-A14-F58',
  title: 'Editor options from existing column values',
  description:
    'A list editor can fill its options from the unique values already in this column or another column, optionally from all data or only filtered rows, sorted and with counts.',
  expectedBehavior:
    'The editor lists existing values; new values added elsewhere appear next time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].editorOptions.valuesFrom',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'field',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'scope',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'company',
          header: 'Company',
          width: 220,
          editor: (context) =>
            choiceEditor(
              editOptionsFromValues(e.store.rows(), 'company').map(
                (o) => o.value,
              ),
            )(context),
        },
      ],
    });
    e.demo.button('Add a new company', () =>
      e.store.update('2', { company: `Newco ${e.log.size + 1}` }),
    );
    e.demo.button('Edit first company', () => e.start('1', 'company'));
  },
} satisfies Example;
