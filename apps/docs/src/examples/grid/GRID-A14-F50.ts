import type { Example } from '../../lib/examples.js';
import { parseDurationEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  parseDurationEdit,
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
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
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
let working = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, effort: 12 })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'effort',
      header: 'Effort (hours)',
      editor: createInputEditor(
        { placeholder: '1d 4h' },
        (t) =>
          parseDurationEdit(t, {
            storeUnit: 'h',
            mode: working ? 'working' : 'calendar',
          }),
        (v) => \`\${String(v)}h\`,
      ),
      format: (v) => \`\${String(v)} h\`,
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addToggle('Working days (8 h)', false, (on) => (working = on));
addButton('Edit first effort', () => e.start('1', 'effort'));
`;

export default {
  featureId: 'GRID-A14-F50',
  title: 'Duration editor with units',
  description:
    'An editor for durations accepts typed text such as "1h 30m" or "2.5 d", or a slider, with unit selection (minutes, hours, days, weeks) and a mode for working time versus calendar time. Optional Apply and Cancel buttons confirm the edit, and an invalid draft can\'t be committed.',
  expectedBehavior:
    'Typing "1d 4h" stores the right value in the store unit; invalid text shows an error and blocks Apply.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'duration'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'units',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'storeUnit',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let working = false;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, effort: 12 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'effort',
          header: 'Effort (hours)',
          editor: inputEditor(
            { placeholder: '1d 4h' },
            (t) =>
              parseDurationEdit(t, {
                storeUnit: 'h',
                mode: working ? 'working' : 'calendar',
              }),
            (v) => `${String(v)}h`,
          ),
          format: (v) => `${String(v)} h`,
        },
      ],
    });
    e.demo.toggle('Working days (8 h)', false, (on) => (working = on));
    e.demo.button('Edit first effort', () => e.start('1', 'effort'));
  },
} satisfies Example;
