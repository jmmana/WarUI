import type { Example } from '../../lib/examples.js';
import { formatColorEdit } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachPopupEditing,
  createInputEditor,
  defineWarGrid,
  formatColorEdit,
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
const palette = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];
let custom = true;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r, i) => ({ ...r, tone: palette[i % 4]! })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'tone',
      header: 'Colour',
      editor: (context) => {
        const handle = createInputEditor({}, (t) =>
          formatColorEdit(t, 'hex', custom ? undefined : palette),
        )(context);
        const wrap = context.doc.createElement('div');
        for (const colour of palette) {
          const swatch = context.doc.createElement('button');
          swatch.type = 'button';
          swatch.setAttribute('aria-label', colour);
          swatch.style.cssText = \`inline-size:28px;block-size:28px;background:\${colour}\`;
          swatch.addEventListener('click', () => {
            (handle.element as HTMLInputElement).value = colour;
            context.commit();
          });
          wrap.append(swatch);
        }
        wrap.prepend(handle.element);
        return { ...handle, element: wrap };
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addToggle('Allow custom colours', true, (on) => (custom = on));
addButton('Edit first colour', () => e.start('1', 'tone'));
`;

export default {
  featureId: 'GRID-A14-F44',
  title: 'Colour picker cell editor',
  description:
    'A cell editor opens a colour picker popup with a swatch palette, a spectrum, hex or RGB input and an optional alpha channel. The cell renders a swatch with the value, and the stored format (hex, rgb, hsl) is configurable.',
  expectedBehavior:
    'The editor opens a picker; choosing a swatch updates the cell; typing a hex code works; disabling custom colours limits users to the palette.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'color'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'colorFormat',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'palette',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const palette = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];
    let custom = true;
    const e = mountEditDemo(target, {
      rows: editRows().map((r, i) => ({ ...r, tone: palette[i % 4]! })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'tone',
          header: 'Colour',
          editor: (context) => {
            const handle = inputEditor({}, (t) =>
              formatColorEdit(t, 'hex', custom ? undefined : palette),
            )(context);
            const wrap = context.doc.createElement('div');
            for (const colour of palette) {
              const swatch = context.doc.createElement('button');
              swatch.type = 'button';
              swatch.setAttribute('aria-label', colour);
              swatch.style.cssText = `inline-size:28px;block-size:28px;background:${colour}`;
              swatch.addEventListener('click', () => {
                (handle.element as HTMLInputElement).value = colour;
                context.commit();
              });
              wrap.append(swatch);
            }
            wrap.prepend(handle.element);
            return { ...handle, element: wrap };
          },
        },
      ],
    });
    e.demo.toggle('Allow custom colours', true, (on) => (custom = on));
    e.demo.button('Edit first colour', () => e.start('1', 'tone'));
  },
} satisfies Example;
