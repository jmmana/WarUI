import { mountGridDom, scopedGridCss } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
} from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const ownedCss = `
.demo-grid-root { max-block-size: 240px; overflow: auto; border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); }
.demo-grid-header { position: sticky; inset-block-start: 0; min-inline-size: max-content; background: var(--wgd-head-bg); border-block-end: 1px solid var(--wgd-strong-line); }
.demo-grid-row { min-inline-size: max-content; }
.demo-grid-row:nth-child(odd) { background: var(--wgd-zebra); }
.demo-grid-cell { flex: 0 0 150px; padding: 6px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.demo-grid-slot:empty { display: none; }
.demo-grid-slot { padding: 4px 0; color: var(--wgd-muted); }`;

const snippet = `import {
  createGrid,
  defineWarGrid,
  mountGridDom,
  scopedGridCss,
  type ColumnDef,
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
const createPeopleGrid = (count = 500, options: Record<string, unknown> = {}) =>
  createGrid<any>({
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    rows: createPeople(count),
    columns: peopleColumns,
    ...options,
  });
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
};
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
const ownedCss = \`
.demo-grid-root { max-block-size: 240px; overflow: auto; border: 1px solid var(--wgd-line); border-radius: 10px; background: var(--wgd-bg); }
.demo-grid-header { position: sticky; inset-block-start: 0; min-inline-size: max-content; background: var(--wgd-head-bg); border-block-end: 1px solid var(--wgd-strong-line); }
.demo-grid-row { min-inline-size: max-content; }
.demo-grid-row:nth-child(odd) { background: var(--wgd-zebra); }
.demo-grid-cell { flex: 0 0 150px; padding: 6px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.demo-grid-slot:empty { display: none; }
.demo-grid-slot { padding: 4px 0; color: var(--wgd-muted); }\`;
const doc = target.ownerDocument;
const api = createPeopleGrid(40);
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.grid = api;
warGrid.height = 220;
warGrid.selectionMode = 'multiple';
warGrid.label = 'People';
target.append(warGrid, panel);
const css = doc.createElement('style');
css.textContent =
  scopedGridCss('demo-grid') +
  ownedCss +
  '[data-overlay="true"] [data-wargrid-owned]{outline:2px solid #0a7}[data-overlay="true"] [data-wargrid-slot]{outline:2px dashed #c60;min-height:1rem}';
const status = addOutput('Ownership status', '', 'Owned DOM');
const stage = doc.createElement('div');
stage.dataset.overlay = 'false';
const container = doc.createElement('div');
stage.append(css, container);
addBox('Owned DOM').append(stage);

let warned = '';
const dom = await mountGridDom(api, {
  container,
  classPrefix: 'demo-grid',
  label: 'Owned DOM',
  development: true,
  onWarning: (message) => {
    warned = message;
  },
});
const toolbarNode = doc.createElement('span');
toolbarNode.textContent = 'Toolbar';
dom.setSlot('toolbar', toolbarNode);
const footerNode = doc.createElement('span');
footerNode.textContent = 'Footer content';
dom.setSlot('footer', footerNode);

addToggle('Ownership overlay', false, (checked) => {
  stage.dataset.overlay = String(checked);
});
const toolbarInput = addInput('Toolbar content', {}, (value) => {
  toolbarNode.textContent = value;
});
toolbarInput.value = 'Toolbar';
let next = 41;
addButton('Inject a foreign node', () => {
  const foreign = doc.createElement('div');
  foreign.textContent = 'Foreign node';
  dom.getRootElement().append(foreign);
});
addButton('Add row', () => {
  warned = '';
  const id = next++;
  const [person] = createPeople(1, id);
  if (!person) return;
  api.setRows([
    ...api.getState().rows,
    { ...person, id, name: \`New person \${id}\` },
  ]);
  const kept = dom.getSlot('toolbar').firstChild === toolbarNode;
  status.value = \`\${warned || 'No foreign nodes.'} Toolbar node kept: \${kept ? 'yes' : 'no'}\`;
});
`;

export default {
  featureId: 'GRID-A01-F21',
  title: 'DOM ownership contract',
  description:
    'The grid owns its root, sets one attribute on the container and exposes toolbar, empty and footer slots.',
  expectedBehavior:
    'The overlay shows owned regions (solid) and consumer slots (dashed). A foreign node injected into the owned body triggers a warning and is removed on the next render. Slot content persists across re-renders.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mountGridDom',
      description: 'Attaches the DOM renderer to a container.',
    },
    {
      kind: 'Attribute',
      name: 'data-wargrid-owned',
      description: 'Marks grid-owned nodes and the container.',
    },
    {
      kind: 'Method',
      name: 'setSlot',
      description: 'Fills the toolbar, empty or footer slot.',
    },
    {
      kind: 'Method',
      name: 'getRootElement',
      description: 'Returns the grid root element.',
    },
    {
      kind: 'Option',
      name: 'classPrefix',
      description: 'Scopes every class set by the grid.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const doc = target.ownerDocument;
    const api = createPeopleGrid(40);
    const demo = mountGridDemo(target, { grid: api, height: 220 });
    const css = doc.createElement('style');
    css.textContent =
      scopedGridCss('demo-grid') +
      ownedCss +
      '[data-overlay="true"] [data-wargrid-owned]{outline:2px solid #0a7}[data-overlay="true"] [data-wargrid-slot]{outline:2px dashed #c60;min-height:1rem}';
    const status = demo.output('Ownership status', '', 'Owned DOM');
    const stage = doc.createElement('div');
    stage.dataset.overlay = 'false';
    const container = doc.createElement('div');
    stage.append(css, container);
    demo.box('Owned DOM').append(stage);

    let warned = '';
    const dom = await mountGridDom(api, {
      container,
      classPrefix: 'demo-grid',
      label: 'Owned DOM',
      development: true,
      onWarning: (message) => {
        warned = message;
      },
    });
    const toolbarNode = doc.createElement('span');
    toolbarNode.textContent = 'Toolbar';
    dom.setSlot('toolbar', toolbarNode);
    const footerNode = doc.createElement('span');
    footerNode.textContent = 'Footer content';
    dom.setSlot('footer', footerNode);

    demo.toggle('Ownership overlay', false, (checked) => {
      stage.dataset.overlay = String(checked);
    });
    const toolbarInput = demo.input('Toolbar content', {}, (value) => {
      toolbarNode.textContent = value;
    });
    toolbarInput.value = 'Toolbar';
    let next = 41;
    demo.button('Inject a foreign node', () => {
      const foreign = doc.createElement('div');
      foreign.textContent = 'Foreign node';
      dom.getRootElement().append(foreign);
    });
    demo.button('Add row', () => {
      warned = '';
      const id = next++;
      const [person] = createPeople(1, id);
      if (!person) return;
      api.setRows([
        ...api.getState().rows,
        { ...person, id, name: `New person ${id}` },
      ]);
      const kept = dom.getSlot('toolbar').firstChild === toolbarNode;
      status.value = `${warned || 'No foreign nodes.'} Toolbar node kept: ${kept ? 'yes' : 'no'}`;
    });
  },
} satisfies Example;
