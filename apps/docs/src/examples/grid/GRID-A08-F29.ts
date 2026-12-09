import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachColumnLayout,
  defineWarGrid,
  type ColumnDef,
  type LayoutColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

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
const peopleColumns: ColumnDef<any>[] = [
  'id',
  'name',
  'age',
  'gender',
  'company',
  'registered',
  'email',
  'phone',
  'address',
  'balance',
  'active',
].map((id) => ({
  id,
  field: id,
  header: id[0]!.toUpperCase() + id.slice(1),
  width: id === 'address' || id === 'email' ? 240 : 130,
}));
const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header!,
    width: c.width!,
    ...overrides[c.id],
  }));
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
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'People';
warGrid.height = 320;
target.append(warGrid);
const people = createPeople(200);
const c = attachColumnLayout<any>(warGrid, {
  rows: people,
  columnDefs: peopleColumns,
  columns: layoutColumns({
    registered: { header: 'Date the account was first registered' },
  }),
  getRowId: (row) => String(row.id),
});
let wrap = true;
let lines = 3;
const apply = () =>
  c.gridElement
    .querySelectorAll<HTMLElement>('[role="columnheader"]')
    .forEach((cell) => {
      const label = cell.querySelector<HTMLElement>('.wg-label');
      if (!label) return;
      cell.style.blockSize = wrap ? 'auto' : '';
      label.style.whiteSpace = wrap ? 'normal' : '';
      label.style.maxBlockSize = wrap ? \`\${lines * 1.5}em\` : '';
    });
c.after(apply);
addToggle('Wrap headers', true, (on) => {
  wrap = on;
  c.render();
});
addInput('Max header lines', { type: 'number', value: '3', min: '1' }, (v) => {
  lines = Number(v) || 1;
  apply();
});
`;

export default {
  featureId: 'GRID-A08-F29',
  title: 'Wrap headers and measure their height',
  description:
    'One option combines all automatic header wrapping and height proposals across A07 and A08. Each header band sizes to its tallest wrapped visible label or renderer within configured limits.',
  expectedBehavior:
    'A narrowed title wraps and its band grows to the measured height.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'wrapHeader',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'autoHeaderHeight',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
    {
      kind: 'Option',
      name: 'maxHeaderLines',
      description:
        'Specified name. Available today through `attachColumnLayout` on `<war-grid>`, over `createColumnLayout`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        registered: { header: 'Date the account was first registered' },
      }),
    });
    let wrap = true;
    let lines = 3;
    const apply = () =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => {
          const label = cell.querySelector<HTMLElement>('.wg-label');
          if (!label) return;
          cell.style.blockSize = wrap ? 'auto' : '';
          label.style.whiteSpace = wrap ? 'normal' : '';
          label.style.maxBlockSize = wrap ? `${lines * 1.5}em` : '';
        });
    c.after(apply);
    c.demo.toggle('Wrap headers', true, (on) => {
      wrap = on;
      c.render();
    });
    c.demo.input(
      'Max header lines',
      { type: 'number', value: '3', min: '1' },
      (v) => {
        lines = Number(v) || 1;
        apply();
      },
    );
  },
} satisfies Example;
