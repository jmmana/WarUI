import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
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
  rows: editRows().map((r) => ({ ...r, rating: 3 })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'rating',
      header: 'Rating (keys 1 to 5)',
      format: (v) => '★'.repeat(Number(v)),
      editor: ({ doc, value, label }) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
        button.setAttribute('aria-label', label);
        let rating = Number(value);
        const paint = () => (button.textContent = \`\${rating} of 5\`);
        button.addEventListener('keydown', (event) => {
          if (/^[1-5]$/.test(event.key)) rating = Number(event.key);
          paint();
        });
        paint();
        return {
          element: button,
          read: () => ({ ok: true, value: rating }),
          focus: () => button.focus(),
        };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addButton('Edit first rating', () => e.start('1', 'rating'));
`;

export default {
  featureId: 'GRID-A14-F20',
  title: 'Custom Editor Contract',
  description:
    'A public, framework-neutral interface for building custom editors: mount, focus, getValue, isPopup and destroy. Teams can plug in a color picker, a rating widget or a domain-specific input, and it works the same as the built-in editors.',
  expectedBehavior:
    'Custom editors open, commit and cancel in the same way as built-in editors. The rating editor accepts number keys from 1 to 5. Validation and dirty tracking apply automatically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].editor: EditorFactory',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'EditorContext',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'editor.mount(el, ctx)',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, rating: 3 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'rating',
          header: 'Rating (keys 1 to 5)',
          format: (v) => '★'.repeat(Number(v)),
          editor: ({ doc, value, label }) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.className = 'wgd-btn';
            button.setAttribute('aria-label', label);
            let rating = Number(value);
            const paint = () => (button.textContent = `${rating} of 5`);
            button.addEventListener('keydown', (event) => {
              if (/^[1-5]$/.test(event.key)) rating = Number(event.key);
              paint();
            });
            paint();
            return {
              element: button,
              read: () => ({ ok: true, value: rating }),
              focus: () => button.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first rating', () => e.start('1', 'rating'));
  },
} satisfies Example;
