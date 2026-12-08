import type { Example } from '../../lib/examples.js';
import { stepEditValue } from '@warlockcode/warui-core';
import { mountEditDemo } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  defineWarGrid,
  stepEditValue,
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
const range = { min: 20, max: 60, step: 1 };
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
      header: 'Age (20 to 60)',
      editor: ({ doc, value, label }) => {
        let current = Number(value);
        const wrap = doc.createElement('div');
        const out = doc.createElement('output');
        out.setAttribute('aria-label', label);
        const buttons = (
          [
            [-1, 'Decrease'],
            [1, 'Increase'],
          ] as const
        ).map(([delta, name]) => {
          const button = doc.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = delta < 0 ? '−' : '+';
          button.setAttribute('aria-label', name);
          let timer: ReturnType<typeof setInterval> | undefined;
          const step = () => {
            current = stepEditValue(current, delta, range);
            paint();
          };
          button.addEventListener('click', step);
          button.addEventListener(
            'pointerdown',
            () => (timer = setInterval(step, 150)),
          );
          for (const type of ['pointerup', 'pointerleave'])
            button.addEventListener(type, () => clearInterval(timer));
          return button;
        });
        const paint = () => {
          out.value = String(current);
          buttons[0]!.disabled = current <= range.min;
          buttons[1]!.disabled = current >= range.max;
        };
        wrap.append(buttons[0]!, out, buttons[1]!);
        paint();
        return {
          element: wrap,
          read: () => ({ ok: true, value: current }),
          focus: () => buttons[1]!.focus(),
        };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first age', () => e.start('1', 'age'));
`;

export default {
  featureId: 'GRID-A14-F49',
  title: 'Stepper counter editor',
  description:
    'Plus and minus buttons inside the cell increase or decrease a numeric value within a range and step, without opening a text editor. Holding a button repeats the step, and the value can still be typed.',
  expectedBehavior:
    'Clicking plus increments; holding repeats; at max the plus button disables.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'stepper'",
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
    const range = { min: 20, max: 60, step: 1 };
    const e = mountEditDemo(target, {
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'age',
          header: 'Age (20 to 60)',
          editor: ({ doc, value, label }) => {
            let current = Number(value);
            const wrap = doc.createElement('div');
            const out = doc.createElement('output');
            out.setAttribute('aria-label', label);
            const buttons = (
              [
                [-1, 'Decrease'],
                [1, 'Increase'],
              ] as const
            ).map(([delta, name]) => {
              const button = doc.createElement('button');
              button.type = 'button';
              button.className = 'wgd-btn';
              button.textContent = delta < 0 ? '−' : '+';
              button.setAttribute('aria-label', name);
              let timer: ReturnType<typeof setInterval> | undefined;
              const step = () => {
                current = stepEditValue(current, delta, range);
                paint();
              };
              button.addEventListener('click', step);
              button.addEventListener(
                'pointerdown',
                () => (timer = setInterval(step, 150)),
              );
              for (const type of ['pointerup', 'pointerleave'])
                button.addEventListener(type, () => clearInterval(timer));
              return button;
            });
            const paint = () => {
              out.value = String(current);
              buttons[0]!.disabled = current <= range.min;
              buttons[1]!.disabled = current >= range.max;
            };
            wrap.append(buttons[0]!, out, buttons[1]!);
            paint();
            return {
              element: wrap,
              read: () => ({ ok: true, value: current }),
              focus: () => buttons[1]!.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first age', () => e.start('1', 'age'));
  },
} satisfies Example;
