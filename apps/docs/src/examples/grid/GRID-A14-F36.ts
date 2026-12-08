import type { Example } from '../../lib/examples.js';
import { mountEditDemo, inputEditor } from './_demo/edit-demo.js';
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
let total: { textContent: string | null } | undefined;
const sum = (id?: string, live?: number) =>
  String(
    e.store
      .rows()
      .reduce(
        (a, r) => a + (r.id === id && live !== undefined ? live : r.age),
        0,
      ),
  );
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows(),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'age',
      header: 'Age',
      editor: (context) => {
        const handle = createInputEditor({ type: 'number' }, (t) => ({
          ok: true,
          value: Number(t),
        }))(context);
        handle.element.addEventListener('input', () => {
          total!.textContent = sum(
            context.row.id,
            Number((handle.element as HTMLInputElement).value),
          );
        });
        return handle;
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
total = addOutput('Live total age', sum(), 'Totals');
e.on((event) => event === 'close' && (total!.textContent = sum()));
addButton('Edit first age', () => e.start('1', 'age'));
`;

export default {
  featureId: 'GRID-A14-F36',
  title: 'Live record update while typing',
  description:
    'With instant update on, each keystroke in an editor writes the value to the record immediately instead of on commit, so linked views, totals and charts update while typing. Escape restores the value from before editing started. Updates can be throttled, and validation still runs on commit.',
  expectedBehavior:
    'Typing changes the total and chart live; Escape restores the original value and the chart.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'instantUpdate',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'throttle',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'columns[].instantUpdate',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let total: { textContent: string | null } | undefined;
    const sum = (id?: string, live?: number) =>
      String(
        e.store
          .rows()
          .reduce(
            (a, r) => a + (r.id === id && live !== undefined ? live : r.age),
            0,
          ),
      );
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'age',
          header: 'Age',
          editor: (context) => {
            const handle = inputEditor({ type: 'number' }, (t) => ({
              ok: true,
              value: Number(t),
            }))(context);
            handle.element.addEventListener('input', () => {
              total!.textContent = sum(
                context.row.id,
                Number((handle.element as HTMLInputElement).value),
              );
            });
            return handle;
          },
        },
      ],
    });
    total = e.demo.output('Live total age', sum(), 'Totals');
    e.on((event) => event === 'close' && (total!.textContent = sum()));
    e.demo.button('Edit first age', () => e.start('1', 'age'));
  },
} satisfies Example;
