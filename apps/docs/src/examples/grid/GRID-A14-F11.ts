import type { Example } from '../../lib/examples.js';
import { createSuggestionLoader } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  createSuggestionLoader,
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
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
const cities = [
  'Bogota',
  'Boston',
  'Berlin',
  'Lima',
  'London',
  'Lisbon',
  'Madrid',
  'Mexico City',
];
let status: { textContent: string | null } | undefined;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, city: 'Lima' })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'city',
      header: 'City',
      editor: (context) => {
        const handle = createInputEditor({ autocomplete: 'off' })(context);
        const list = context.doc.createElement('datalist');
        list.id = \`cities-\${context.row.id}\`;
        const input = handle.element as HTMLInputElement;
        input.setAttribute('list', list.id);
        const wrap = context.doc.createElement('div');
        wrap.append(input, list);
        const loader = createSuggestionLoader(
          async (q) =>
            cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())),
          {
            onState: ({ status: state, items }) => {
              if (status)
                status.textContent =
                  state === 'done' && !items.length
                    ? 'No matches'
                    : \`\${state}: \${items.join(', ')}\`;
              list.replaceChildren(...items.map((i) => new Option(i, i)));
            },
          },
        );
        input.addEventListener('input', () => loader.query(input.value));
        return { ...handle, element: wrap };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
status = addOutput('Lookup status', 'Type two characters', 'Autocomplete');
addButton('Edit first city', () => e.start('1', 'city'));
`;

export default {
  featureId: 'GRID-A14-F11',
  title: 'Async Autocomplete Editor',
  description:
    'Fetches suggestions from a remote source as the user types, with debouncing, request cancellation, and loading and empty states. Large lookup tables such as customers or SKUs cannot be loaded up front.',
  expectedBehavior:
    'No request is sent until the minimum number of characters is typed. Requests are debounced. Earlier requests are cancelled when a newer query starts. A loading indicator shows while waiting, followed by results, an empty state or an error message.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'autocomplete'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.fetchSuggestions(query, signal)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.debounceMs',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cities = [
      'Bogota',
      'Boston',
      'Berlin',
      'Lima',
      'London',
      'Lisbon',
      'Madrid',
      'Mexico City',
    ];
    let status: { textContent: string | null } | undefined;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, city: 'Lima' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'city',
          header: 'City',
          editor: (context) => {
            const handle = inputEditor({ autocomplete: 'off' })(context);
            const list = context.doc.createElement('datalist');
            list.id = `cities-${context.row.id}`;
            const input = handle.element as HTMLInputElement;
            input.setAttribute('list', list.id);
            const wrap = context.doc.createElement('div');
            wrap.append(input, list);
            const loader = createSuggestionLoader(
              async (q) =>
                cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())),
              {
                onState: ({ status: state, items }) => {
                  if (status)
                    status.textContent =
                      state === 'done' && !items.length
                        ? 'No matches'
                        : `${state}: ${items.join(', ')}`;
                  list.replaceChildren(...items.map((i) => new Option(i, i)));
                },
              },
            );
            input.addEventListener('input', () => loader.query(input.value));
            return { ...handle, element: wrap };
          },
        },
      ],
    });
    status = e.demo.output(
      'Lookup status',
      'Type two characters',
      'Autocomplete',
    );
    e.demo.button('Edit first city', () => e.start('1', 'city'));
  },
} satisfies Example;
