import type { Example } from '../../lib/examples.js';
import { parseDateRangeEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  parseDateRangeEdit,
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
type Range = { start: string; end: string };
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({
    ...r,
    leave: { start: '2025-01-06', end: '2025-01-10' },
  })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'leave',
      header: 'Leave (max 30 days)',
      width: 260,
      editor: createInputEditor(
        {},
        (t) => parseDateRangeEdit(t, { maxDays: 30 }),
        (v) => \`\${(v as Range).start} – \${(v as Range).end}\`,
      ),
      format: (v) => \`\${(v as Range).start} – \${(v as Range).end}\`,
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first range', () => e.start('1', 'leave'));
`;

export default {
  featureId: 'GRID-A14-F14',
  title: 'Date Range Editor',
  description:
    'Edits a start date and an end date in a single cell using a two-month range picker. It can store one object or write to two separate fields. Bookings, campaigns and contracts usually use date ranges.',
  expectedBehavior:
    "The first click sets the start date, hovering previews the range, and the second click sets the end date and commits. Typed input such as '2025-01-01 – 2025-01-31' is parsed. Ranges that are too short or too long are rejected.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'dateRange'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.startField',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.endField',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    type Range = { start: string; end: string };
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({
        ...r,
        leave: { start: '2025-01-06', end: '2025-01-10' },
      })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'leave',
          header: 'Leave (max 30 days)',
          width: 260,
          editor: inputEditor(
            {},
            (t) => parseDateRangeEdit(t, { maxDays: 30 }),
            (v) => `${(v as Range).start} – ${(v as Range).end}`,
          ),
          format: (v) => `${(v as Range).start} – ${(v as Range).end}`,
        },
      ],
    });
    e.demo.button('Edit first range', () => e.start('1', 'leave'));
  },
} satisfies Example;
