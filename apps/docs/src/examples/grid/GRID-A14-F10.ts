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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, skills: ['SQL'] })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'skills',
      header: 'Skills (max 3)',
      width: 260,
      editor: createChoiceEditor(
        ['SQL', 'TypeScript', 'Go', 'Rust', 'Design'],
        {
          multiple: true,
          max: 3,
        },
      ),
      format: (v) => (v as string[]).join(', '),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first skills', () => e.start('1', 'skills'));
`;

export default {
  featureId: 'GRID-A14-F10',
  title: 'Multiselect Editor',
  description:
    'Edits cells that hold several values from a list, showing the selected values as chips. It stores arrays and supports an optional maximum number of selections. Tags, roles and categories often need this.',
  expectedBehavior:
    'The popup list has a checkbox on each option. Selected items show as removable chips. When the maximum is reached, the remaining options are disabled. The committed value is an array in selection order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editor: 'multiselect'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.options',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editorParams.maxSelections',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, skills: ['SQL'] })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'skills',
          header: 'Skills (max 3)',
          width: 260,
          editor: choiceEditor(['SQL', 'TypeScript', 'Go', 'Rust', 'Design'], {
            multiple: true,
            max: 3,
          }),
          format: (v) => (v as string[]).join(', '),
        },
      ],
    });
    e.demo.button('Edit first skills', () => e.start('1', 'skills'));
  },
} satisfies Example;
