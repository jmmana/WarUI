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
  rows: editRows().map((r) => ({ ...r, notes: \`Notes for \${r.name}\` })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'notes',
      header: 'Notes (Shift+Enter adds a line)',
      width: 320,
      editor: ({ doc, value, label }) => {
        const wrap = doc.createElement('div');
        const text = doc.createElement('textarea');
        text.rows = 4;
        text.maxLength = 120;
        text.value = String(value);
        text.setAttribute('aria-label', label);
        const left = doc.createElement('div');
        const count = () =>
          (left.textContent = \`\${120 - text.value.length} characters left\`);
        text.addEventListener('input', count);
        count();
        wrap.append(text, left);
        return {
          element: wrap,
          read: () => ({ ok: true, value: text.value }),
          focus: () => text.focus(),
        };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first note', () => e.start('1', 'notes'));
`;

export default {
  featureId: 'GRID-A14-F08',
  title: 'Textarea Editor',
  description:
    'A multi-line editor for long text. It can open inside the cell or as a popup larger than the cell. The keys that insert a newline and the keys that commit must be configurable, because Enter cannot do both.',
  expectedBehavior:
    'The popup textarea opens anchored to the cell and stays within the viewport. Pressing the configured newline key inserts a line break. The commit key saves the value. A character counter shows the remaining characters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'textarea'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.popup',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.rows',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, notes: `Notes for ${r.name}` })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'notes',
          header: 'Notes (Shift+Enter adds a line)',
          width: 320,
          editor: ({ doc, value, label }) => {
            const wrap = doc.createElement('div');
            const text = doc.createElement('textarea');
            text.rows = 4;
            text.maxLength = 120;
            text.value = String(value);
            text.setAttribute('aria-label', label);
            const left = doc.createElement('div');
            const count = () =>
              (left.textContent = `${120 - text.value.length} characters left`);
            text.addEventListener('input', count);
            count();
            wrap.append(text, left);
            return {
              element: wrap,
              read: () => ({ ok: true, value: text.value }),
              focus: () => text.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first note', () => e.start('1', 'notes'));
  },
} satisfies Example;
