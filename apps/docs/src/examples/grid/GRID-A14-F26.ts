import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  type EditField,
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
const defaultFields: EditField[] = [
  { field: 'name', header: 'Name', width: 180 },
  { field: 'company', header: 'Company', width: 170 },
  {
    field: 'age',
    header: 'Age',
    width: 90,
    editor: createInputEditor({ type: 'number' }, (text) => ({
      ok: true,
      value: Number(text),
    })),
  },
  { field: 'gender', header: 'Gender', width: 110 },
  { field: 'email', header: 'Email', width: 260 },
];
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
};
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
const drawer = addBox('Drawer');
const name = target.ownerDocument.createElement('input');
name.setAttribute('aria-label', 'Drawer name');
drawer.append(name);
let at = 0;
let discard = false;
const open = (next: number) => {
  const rows = warGrid.api!.getVisibleRows();
  const current = rows[at];
  if (current && name.value && name.value !== current.name && !discard)
    e.store.update(current.id, { name: name.value });
  at = Math.max(0, Math.min(rows.length - 1, next));
  name.value = warGrid.api!.getVisibleRows()[at]!.name;
  editLog.add(\`drawer shows row \${at + 1}\`);
};
addToggle('Discard unsaved on switch', false, (on) => (discard = on));
addButton('Previous', () => open(at - 1));
addButton('Next', () => open(at + 1));
name.value = e.store.rows()[0]!.name;
`;

export default {
  featureId: 'GRID-A14-F26',
  title: 'Drawer Edit Panel',
  description:
    'Edits the selected row in a side drawer while the grid stays visible and interactive. Users can move to the previous or next row from the drawer. This works well for reviewing records one after another while keeping the list in view.',
  expectedBehavior:
    "Selecting a row opens it in the drawer, and the grid highlights that row. The Previous and Next buttons follow the grid's current sort and filter order. If the user switches rows with unsaved changes, the configured policy applies.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'drawer'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'openDrawer(rowId)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: "drawerPosition: 'right'|'left'|'bottom'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target);
    const drawer = e.demo.box('Drawer');
    const name = target.ownerDocument.createElement('input');
    name.setAttribute('aria-label', 'Drawer name');
    drawer.append(name);
    let at = 0;
    let discard = false;
    const open = (next: number) => {
      const rows = e.demo.grid.getVisibleRows();
      const current = rows[at];
      if (current && name.value && name.value !== current.name && !discard)
        e.store.update(current.id, { name: name.value });
      at = Math.max(0, Math.min(rows.length - 1, next));
      name.value = e.demo.grid.getVisibleRows()[at]!.name;
      e.log.add(`drawer shows row ${at + 1}`);
    };
    e.demo.toggle('Discard unsaved on switch', false, (on) => (discard = on));
    e.demo.button('Previous', () => open(at - 1));
    e.demo.button('Next', () => open(at + 1));
    name.value = e.store.rows()[0]!.name;
  },
} satisfies Example;
