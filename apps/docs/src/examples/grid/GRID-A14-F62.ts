import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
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
let show = true;
const hint =
  (placeholder: string) =>
  (context: Parameters<ReturnType<typeof createInputEditor>>[0]) =>
    createInputEditor(show ? { placeholder } : {})(context);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r, i) => (i ? r : { ...r, name: '', company: '' })),
  fields: [
    { field: 'name', header: 'Name', editor: hint('Name') },
    {
      field: 'company',
      header: 'Company',
      editor: hint('Where do they work?'),
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addToggle('Show placeholders', true, (on) => (show = on));
addButton('Edit empty name', () => e.start('1', 'name'));
`;

export default {
  featureId: 'GRID-A14-F62',
  title: 'Editor placeholder text',
  description:
    'Empty cell editors show placeholder text, by default the column header, or a per-column string such as "e.g. 0612 345 678". Placeholders are only visual and never stored.',
  expectedBehavior:
    'Empty editors show the header text or the custom hint; typing removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'showPlaceholders',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'columns[].placeholder',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let show = true;
    const hint =
      (placeholder: string) =>
      (context: Parameters<ReturnType<typeof inputEditor>>[0]) =>
        inputEditor(show ? { placeholder } : {})(context);
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => (i ? r : { ...r, name: '', company: '' })),
      fields: [
        { field: 'name', header: 'Name', editor: hint('Name') },
        {
          field: 'company',
          header: 'Company',
          editor: hint('Where do they work?'),
        },
      ],
    });
    e.demo.toggle('Show placeholders', true, (on) => (show = on));
    e.demo.button('Edit empty name', () => e.start('1', 'name'));
  },
} satisfies Example;
