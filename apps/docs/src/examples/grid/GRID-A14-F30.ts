import type { Example } from '../../lib/examples.js';
import { applyEditMask } from '@warlockcode/warui-core';
import { mountEditDemo, editRows, inputEditor } from './_demo/edit-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  applyEditMask,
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
let raw = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid, panel);
const editLog = addLog('Edit event log');
const e = attachPopupEditing(warGrid, {
  rows: editRows().map((r) => ({ ...r, code: '(555) 010-000' })),
  fields: [
    { field: 'name', header: 'Name' },
    {
      field: 'code',
      header: 'Phone (999) 999-999',
      width: 220,
      editor: (context) => {
        const handle = createInputEditor({ inputmode: 'numeric' }, (t) => {
          const mask = applyEditMask(t, '(999) 999-999');
          return mask.complete
            ? { ok: true, value: raw ? mask.raw : mask.masked }
            : { ok: false, error: 'Incomplete number' };
        })(context);
        const input = handle.element as HTMLInputElement;
        input.addEventListener(
          'input',
          () =>
            (input.value = applyEditMask(input.value, '(999) 999-999').masked),
        );
        return handle;
      },
    },
  ],
  onCommit: (c) =>
    editLog.add(
      \`\${c.field} row \${c.id}: \${String(c.oldValue)} → \${String(c.newValue)}\`,
    ),
});
addToggle('Store raw digits', false, (on) => (raw = on));
addButton('Edit first phone', () => e.start('1', 'code'));
`;

export default {
  featureId: 'GRID-A14-F30',
  title: 'Masked input editor',
  description:
    'Text editors accept a pattern mask built from tokens for digits, letters, alphanumerics and optional characters, and insert fixed characters such as dashes, spaces or parentheses automatically while typing. The same mask can format the displayed value, and a setting decides whether the record stores the raw characters or the masked text. This merges three ideas from the comparison: a masked input editor, an input mask editor and input pattern masks.',
  expectedBehavior:
    'Typing digits fills the mask and skips literals; letters in a digit slot are rejected; the record panel shows raw or masked values according to the mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].editor = 'mask'",
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'mask',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
    {
      kind: 'Option',
      name: 'maskStore',
      description:
        'Specified name. Available today through `attachPopupEditing` on `<war-grid>`, over `createEditStore`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let raw = false;
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, code: '(555) 010-000' })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'code',
          header: 'Phone (999) 999-999',
          width: 220,
          editor: (context) => {
            const handle = inputEditor({ inputmode: 'numeric' }, (t) => {
              const mask = applyEditMask(t, '(999) 999-999');
              return mask.complete
                ? { ok: true, value: raw ? mask.raw : mask.masked }
                : { ok: false, error: 'Incomplete number' };
            })(context);
            const input = handle.element as HTMLInputElement;
            input.addEventListener(
              'input',
              () =>
                (input.value = applyEditMask(
                  input.value,
                  '(999) 999-999',
                ).masked),
            );
            return handle;
          },
        },
      ],
    });
    e.demo.toggle('Store raw digits', false, (on) => (raw = on));
    e.demo.button('Edit first phone', () => e.start('1', 'code'));
  },
} satisfies Example;
