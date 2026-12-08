import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, full: r.name })),
  fields: [
    { field: 'full', header: 'Full name', width: 200 },
    { field: 'first', header: 'First' },
    { field: 'last', header: 'Last' },
  ],
  commit: (id, field, value) => {
    const parsed = String(value).trim().replace(/\\s+/g, ' ');
    if (!parsed) return 'A name is required';
    const [first = '', ...rest] = parsed.split(' ');
    const patch =
      field === 'full'
        ? { full: parsed, first, last: rest.join(' ') }
        : { [field]: parsed };
    editLog.add(
      \`raw "\${String(value)}" parsed "\${parsed}" stored \${JSON.stringify(patch)}\`,
    );
    return e.store.update(id, patch).error;
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first name', () => e.start('1', 'full'));
`;

export default {
  featureId: 'GRID-A14-F16',
  title: 'Value Parsing, Setting and Formatting',
  description:
    'Separates the editor value, the stored value and the displayed value using parser, setter and formatter hooks. This allows nested fields, computed writes and converting a value into a different type before it is stored.',
  expectedBehavior:
    'Editing Full Name writes firstName and lastName through the setter. The parser changes the value before validation. The formatter controls how the value is displayed. The event log shows the raw, parsed and stored values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].valueGetter',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'columns[].valueSetter',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'columns[].valueParser',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, full: r.name })),
      fields: [
        { field: 'full', header: 'Full name', width: 200 },
        { field: 'first', header: 'First' },
        { field: 'last', header: 'Last' },
      ],
      commit: (id, field, value) => {
        const parsed = String(value).trim().replace(/\s+/g, ' ');
        if (!parsed) return 'A name is required';
        const [first = '', ...rest] = parsed.split(' ');
        const patch =
          field === 'full'
            ? { full: parsed, first, last: rest.join(' ') }
            : { [field]: parsed };
        editLog.add(
          `raw "${String(value)}" parsed "${parsed}" stored ${JSON.stringify(patch)}`,
        );
        return e.store.update(id, patch).error;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'full'));
  },
} satisfies Example;
