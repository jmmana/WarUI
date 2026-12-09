import type { Example } from '../../lib/examples.js';
import { parseCurrencyEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  parseCurrencyEdit,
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
const money = (currency: string) =>
  createInputEditor({ inputmode: 'decimal', placeholder: currency }, (t) =>
    parseCurrencyEdit(t, currency),
  );
const format = (currency: string) => (v: unknown) =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).format(
    Number(v),
  );
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, yen: Math.round(r.balance) })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'balance',
      header: 'Balance (EUR)',
      editor: money('EUR'),
      format: format('EUR'),
    },
    {
      field: 'yen',
      header: 'Balance (JPY)',
      editor: money('JPY'),
      format: format('JPY'),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first amount', () => e.start('1', 'balance'));
`;

export default {
  featureId: 'GRID-A14-F06',
  title: 'Currency Editor',
  description:
    'Edits money values using a currency code, minor-unit precision and a locale-formatted display. It accepts plain digits while editing and shows the formatted amount afterwards. An option stores amounts as integer minor units to avoid floating-point errors.',
  expectedBehavior:
    "The editor shows the currency symbol as a prefix and accepts numeric input. The commit rounds to the currency's minor units (JPY has 0 decimals and EUR has 2). The stored value is a decimal or an integer in minor units, depending on the toggle.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'currency'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.currency',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.currencyField',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const money = (currency: string) =>
      inputEditor({ inputmode: 'decimal', placeholder: currency }, (t) =>
        parseCurrencyEdit(t, currency),
      );
    const format = (currency: string) => (v: unknown) =>
      new Intl.NumberFormat('en', { style: 'currency', currency }).format(
        Number(v),
      );
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'balance',
          header: 'Balance (EUR)',
          editor: money('EUR'),
          format: format('EUR'),
        },
        {
          field: 'yen',
          header: 'Balance (JPY)',
          editor: money('JPY'),
          format: format('JPY'),
        },
      ],
      rows: editRows().map((r) => ({ ...r, yen: Math.round(r.balance) })),
    });
    e.demo.button('Edit first amount', () => e.start('1', 'balance'));
  },
} satisfies Example;
