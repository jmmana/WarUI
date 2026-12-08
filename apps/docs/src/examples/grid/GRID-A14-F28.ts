import type { Example } from '../../lib/examples.js';
import { saveEditChange } from '@warlockcode/warui-core';
import { mountEditDemo } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  saveEditChange,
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
let fail = false;
const states = new Map<string, string>();
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: defaultFields,
  cellClass: (row) =>
    states.get(row.id) === 'pending'
      ? 'is-readonly'
      : states.get(row.id) === 'error'
        ? 'is-negative'
        : '',
  commit: (id, field, value) => {
    const result = e.store.update(id, { [field]: value });
    const change = result.changes[0];
    if (!change) return result.error;
    void saveEditChange(
      change,
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (fail) throw new Error('Server refused');
      },
      {
        rollback: (c) => e.store.update(c.id, { [c.field]: c.oldValue }),
        onState: (state, detail) => {
          states.set(id, state);
          editLog.add(\`row \${id} \${state} \${String(detail ?? '')}\`);
          e.redraw();
        },
      },
    );
    return undefined;
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addToggle('Server fails', false, (on) => (fail = on));
addButton('Edit first name', () => e.start('1', 'name'));
`;

export default {
  featureId: 'GRID-A14-F28',
  title: 'Async Save and Server Reconciliation',
  description:
    'Handles saves that go to a server for any edit mode. It covers optimistic updates, per-row pending states, rollback when the save fails, conflict detection and swapping temporary IDs for server IDs. This links client-side editing to a backend reliably.',
  expectedBehavior:
    "Pending rows show a spinner and cannot be edited, or can be edited with queued changes, depending on the configuration. Failed rows roll back or keep the user's values with an error message. Conflicts offer 'Keep mine' or 'Reload'. Temporary IDs are swapped for server IDs without losing focus.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'saveHandler(changes, signal)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'optimisticUpdates',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: "rowSaveState: 'pending'|'saved'|'error'|'conflict'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let fail = false;
    const states = new Map<string, string>();
    const e = mountEditDemo(target, {
      cellClass: (row) =>
        states.get(row.id) === 'pending'
          ? 'is-readonly'
          : states.get(row.id) === 'error'
            ? 'is-negative'
            : '',
      commit: (id, field, value) => {
        const result = e.store.update(id, { [field]: value });
        const change = result.changes[0];
        if (!change) return result.error;
        void saveEditChange(
          change,
          async () => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            if (fail) throw new Error('Server refused');
          },
          {
            rollback: (c) => e.store.update(c.id, { [c.field]: c.oldValue }),
            onState: (state, detail) => {
              states.set(id, state);
              editLog.add(`row ${id} ${state} ${String(detail ?? '')}`);
              e.redraw();
            },
          },
        );
        return undefined;
      },
    });
    e.demo.toggle('Server fails', false, (on) => (fail = on));
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
