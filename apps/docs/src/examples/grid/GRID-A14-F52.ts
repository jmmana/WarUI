import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, choiceEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createChoiceEditor,
  defineWarGrid,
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
const people = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, owners: ['Ada Lovelace'] })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'owners',
      header: 'Owners',
      width: 280,
      format: (v) => (v as string[]).join(', '),
      editor: (context) => {
        const list = createChoiceEditor(people, { multiple: true, max: 3 })(
          context,
        );
        const search = context.doc.createElement('input');
        search.setAttribute('aria-label', 'Search people');
        search.addEventListener('input', () =>
          list.element
            .querySelectorAll('label')
            .forEach(
              (l) =>
                (l.hidden = !l
                  .textContent!.toLowerCase()
                  .includes(search.value.toLowerCase())),
            ),
        );
        const wrap = context.doc.createElement('div');
        wrap.append(search, list.element);
        return {
          element: wrap,
          read: list.read,
          focus: () => search.focus(),
        };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first owners', () => e.start('1', 'owners'));
`;

export default {
  featureId: 'GRID-A14-F52',
  title: 'People picker editor',
  description:
    'A searchable picker assigns one or more people or resources to a row, showing avatar, name and a secondary line such as role or team. The cell stores stable ids and renders chips, while the picker loads people from an array or an async source.',
  expectedBehavior:
    'Typing filters people; picking adds a chip; removing a chip updates the value; async mode shows a loading state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'people'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'peopleSource',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'idField',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const people = [
      'Ada Lovelace',
      'Alan Turing',
      'Grace Hopper',
      'Linus Torvalds',
      'Margaret Hamilton',
    ];
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, owners: ['Ada Lovelace'] })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'owners',
          header: 'Owners',
          width: 280,
          format: (v) => (v as string[]).join(', '),
          editor: (context) => {
            const list = choiceEditor(people, { multiple: true, max: 3 })(
              context,
            );
            const search = context.doc.createElement('input');
            search.setAttribute('aria-label', 'Search people');
            search.addEventListener('input', () =>
              list.element
                .querySelectorAll('label')
                .forEach(
                  (l) =>
                    (l.hidden = !l
                      .textContent!.toLowerCase()
                      .includes(search.value.toLowerCase())),
                ),
            );
            const wrap = context.doc.createElement('div');
            wrap.append(search, list.element);
            return {
              element: wrap,
              read: list.read,
              focus: () => search.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first owners', () => e.start('1', 'owners'));
  },
} satisfies Example;
