import type { Example } from '../../lib/examples.js';
import { parseTextEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  parseTextEdit,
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
  rows: editRows().map((r) => ({ ...r, code: \`C\${r.id}\` })),
  fields: [
    {
      field: 'name',
      header: 'Name',
      editor: createInputEditor({ maxlength: '30' }, (t) => ({
        ok: true,
        value: parseTextEdit(t, { trim: true, maxLength: 30 }),
      })),
    },
    {
      field: 'code',
      header: 'Code',
      editor: createInputEditor({ maxlength: '6' }, (t) => ({
        ok: true,
        value: parseTextEdit(t, {
          trim: true,
          uppercase: true,
          maxLength: 6,
        }),
      })),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first code', () => e.start('1', 'code'));
`;

export default {
  featureId: 'GRID-A14-F04',
  title: 'Text Editor',
  description:
    'The default single-line text editor, with options for max length, trimming, placeholder and input pattern. Most editable columns are plain text, so this editor sets the common behaviour all other editors follow.',
  expectedBehavior:
    'The editor accepts no more than maxLength characters. Leading and trailing spaces are removed on commit when trim is on. Values in the Code column are converted to uppercase on commit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'text'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.maxLength',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.trim',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      fields: [
        {
          field: 'name',
          header: 'Name',
          editor: inputEditor({ maxlength: '30' }, (t) => ({
            ok: true,
            value: parseTextEdit(t, { trim: true, maxLength: 30 }),
          })),
        },
        {
          field: 'code',
          header: 'Code',
          editor: inputEditor({ maxlength: '6' }, (t) => ({
            ok: true,
            value: parseTextEdit(t, {
              trim: true,
              uppercase: true,
              maxLength: 6,
            }),
          })),
        },
      ],
      rows: editRows().map((r) => ({ ...r, code: `C${r.id}` })),
    });
    e.demo.button('Edit first code', () => e.start('1', 'code'));
  },
} satisfies Example;
