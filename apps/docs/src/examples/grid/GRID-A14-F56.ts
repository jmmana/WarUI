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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r, i) => ({ ...r, progress: (i * 15) % 101 })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'progress',
      header: 'Progress',
      width: 220,
      format: (v) => \`\${'█'.repeat(Math.round(Number(v) / 10))} \${String(v)}%\`,
      editor: (context) => {
        const handle = createInputEditor(
          { type: 'range', min: '0', max: '100', step: '1' },
          (t) => ({ ok: true, value: Number(t) }),
        )(context);
        handle.element.addEventListener('change', () => context.commit());
        return handle;
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first progress', () => e.start('1', 'progress'));
`;

export default {
  featureId: 'GRID-A14-F56',
  title: 'Progress bar drag editor',
  description:
    "Cells rendered as progress bars can be edited by dragging the bar end, reusing the formatter's min and max. The value is shown while dragging and the change commits on release.",
  expectedBehavior:
    'Dragging changes the bar and value; release commits; keyboard arrows change it by one step.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'progress'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'min',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'max',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({ ...r, progress: (i * 15) % 101 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'progress',
          header: 'Progress',
          width: 220,
          format: (v) =>
            `${'█'.repeat(Math.round(Number(v) / 10))} ${String(v)}%`,
          editor: (context) => {
            const handle = inputEditor(
              { type: 'range', min: '0', max: '100', step: '1' },
              (t) => ({ ok: true, value: Number(t) }),
            )(context);
            handle.element.addEventListener('change', () => context.commit());
            return handle;
          },
        },
      ],
    });
    e.demo.button('Edit first progress', () => e.start('1', 'progress'));
  },
} satisfies Example;
