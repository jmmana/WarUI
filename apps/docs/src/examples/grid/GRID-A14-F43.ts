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
const options = new Set(['Design', 'Sales', 'Support']);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, team: 'Sales' })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'team',
      header: 'Team',
      editor: (context) => {
        const handle = createInputEditor()(context);
        const input = handle.element as HTMLInputElement;
        const list = context.doc.createElement('datalist');
        list.id = 'team-options';
        list.append(...[...options].map((o) => new Option(o, o)));
        input.setAttribute('list', list.id);
        const hint = context.doc.createElement('div');
        input.addEventListener(
          'input',
          () =>
            (hint.textContent = options.has(input.value)
              ? ''
              : \`Enter creates '\${input.value}'\`),
        );
        const wrap = context.doc.createElement('div');
        wrap.append(input, list, hint);
        return {
          element: wrap,
          focus: () => input.focus(),
          read: () => {
            const value = input.value.trim();
            if (!value) return { ok: false, error: 'Choose or type a team' };
            options.add(value);
            return { ok: true, value };
          },
        };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first team', () => e.start('1', 'team'));
`;

export default {
  featureId: 'GRID-A14-F43',
  title: 'Combobox editor that accepts new options',
  description:
    "A combobox editor lets users type a value that is not in the list; on Enter the value is added to the column's options and saved. An optional callback can validate the value or persist it to the server first.",
  expectedBehavior:
    'Typing a new name shows a "Create \'X\'" item; Enter adds it and stores it in the cell; it appears for other rows too.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'combo'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'allowNewOptions',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'onNewOption(value)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const options = new Set(['Design', 'Sales', 'Support']);
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, team: 'Sales' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'team',
          header: 'Team',
          editor: (context) => {
            const handle = inputEditor()(context);
            const input = handle.element as HTMLInputElement;
            const list = context.doc.createElement('datalist');
            list.id = 'team-options';
            list.append(...[...options].map((o) => new Option(o, o)));
            input.setAttribute('list', list.id);
            const hint = context.doc.createElement('div');
            input.addEventListener(
              'input',
              () =>
                (hint.textContent = options.has(input.value)
                  ? ''
                  : `Enter creates '${input.value}'`),
            );
            const wrap = context.doc.createElement('div');
            wrap.append(input, list, hint);
            return {
              element: wrap,
              focus: () => input.focus(),
              read: () => {
                const value = input.value.trim();
                if (!value)
                  return { ok: false, error: 'Choose or type a team' };
                options.add(value);
                return { ok: true, value };
              },
            };
          },
        },
      ],
    });
    e.demo.button('Edit first team', () => e.start('1', 'team'));
  },
} satisfies Example;
