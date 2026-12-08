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
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
  rows: editRows(),
  fields: defaultFields,
  commit: (id, field, value) => {
    const status = addOutput('Server', '', 'Confirmation');
    if (String(value).length < 2) return 'Server: the value is too short';
    status.textContent = 'waiting for confirmation';
    setTimeout(() => {
      e.store.update(id, { [field]: value });
      status.textContent = 'confirmed';
    }, 500);
    return undefined;
  },
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first name', () => e.start('1', 'name'));
`;

export default {
  featureId: 'GRID-A14-F29',
  title: 'Cell-Level Pessimistic Commit with Server Confirmation',
  description:
    'Lets the application decide, for each cell edit, whether the value is accepted, holding the edit in a pending state until a server or business rule confirms it. The editor stays visible but locked, the post-commit navigation waits, and the application then confirms, rejects silently, or fails with a message attached to the cell. It complements the row-level saveHandler in F28 for data-entry screens that save each cell individually. This capability exists in vue-editable-grid (https://github.com/eledwinn/vue-editable-grid) through its cell-updated callbacks (markAsPending, confirm, markAsFailed).',
  expectedBehavior:
    "In pessimistic mode, Enter shows a spinner in the cell, disables the editor and keeps focus there. An accepted commit writes the value and then moves to the next row. A rejection with a message shows an error marker and tooltip and reopens the editor with the user's value. A silent rejection restores the original value. Escape during a pending commit aborts the request through the AbortSignal.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'onCellCommit(ctx) → void | Promise<void>',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'ctx.preventDefault()',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'ctx.markPending()',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      commit: (id, field, value) => {
        const status = e.demo.output('Server', '', 'Confirmation');
        if (String(value).length < 2) return 'Server: the value is too short';
        status.textContent = 'waiting for confirmation';
        setTimeout(() => {
          e.store.update(id, { [field]: value });
          status.textContent = 'confirmed';
        }, 500);
        return undefined;
      },
    });
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
