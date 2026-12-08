import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const createTree = () =>
  ['Engineering', 'Sales', 'Support'].flatMap((department, d) => [
    {
      id: \`d\${d}\`,
      parentId: undefined as string | undefined,
      name: department,
      owner: 'Ada',
      size: 0,
    },
    ...[0, 1, 2].flatMap((t) => [
      {
        id: \`d\${d}t\${t}\`,
        parentId: \`d\${d}\`,
        name: \`\${department} team \${t + 1}\`,
        owner: 'Bruno',
        size: 0,
      },
      ...[0, 1, 2, 3].map((p) => ({
        id: \`d\${d}t\${t}p\${p}\`,
        parentId: \`d\${d}t\${t}\`,
        name: \`Person \${d + 1}.\${t + 1}.\${p + 1}\`,
        owner: ['Ada', 'Bruno', 'Celia', 'Diego'][p]!,
        size: 1 + ((d * 7 + t * 5 + p * 3) % 17),
      })),
    ]),
  ]);
const treeColumns: WarGridColumn<any>[] = [
  { id: 'name', header: 'Name', width: 320 },
  { id: 'owner', header: 'Owner', width: 160 },
  { id: 'size', header: 'Size', width: 120, aggregate: 'sum' },
];
const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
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
let onlyExpanded = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = createTree();
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 2,
};
target.append(warGrid, panel);
const out = addCode('Export');
let format: 'indent' | 'levelColumn' | 'pathColumn' | 'nested' = 'indent';
const run = () =>
  (out.textContent = warGrid
    .treeApi!.exportData({ format, onlyExpanded })
    .split(/\\r?\\n/)
    .slice(0, 14)
    .join('\\n'));
addSelect(
  'Format',
  [
    ['indent', 'Indented'],
    ['levelColumn', 'Level column'],
    ['pathColumn', 'Path column'],
    ['nested', 'Nested JSON'],
  ],
  (value) => {
    format = value as typeof format;
    run();
  },
);
addToggle('Only expanded', false, (on) => {
  onlyExpanded = on;
  run();
});
run();
`;

export default {
  featureId: 'GRID-A17-F20',
  title: 'Exporting tree data with hierarchy',
  description:
    'Exports tree data to CSV or JSON while preserving the hierarchy. Options include an indented label, a level column, a path column or nested JSON, with a choice of expanded-only or all rows. Exported data then remains meaningful outside the grid.',
  expectedBehavior:
    'Export the tree as indented, level, path or nested JSON, with all rows or only the open ones.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'exportCsv',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'exportJson',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: "treeExportFormat ('indent' | 'levelColumn' | 'pathColumn' | 'nested')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'exportOnlyExpanded',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let onlyExpanded = false;
    const { kit, demo } = mountTreeDemo(target);
    const out = demo.code('Export');
    let format: 'indent' | 'levelColumn' | 'pathColumn' | 'nested' = 'indent';
    const run = () =>
      (out.textContent = kit
        .exportData({ format, onlyExpanded })
        .split(/\r?\n/)
        .slice(0, 14)
        .join('\n'));
    demo.select(
      'Format',
      [
        ['indent', 'Indented'],
        ['levelColumn', 'Level column'],
        ['pathColumn', 'Path column'],
        ['nested', 'Nested JSON'],
      ],
      (value) => {
        format = value as typeof format;
        run();
      },
    );
    demo.toggle('Only expanded', false, (on) => {
      onlyExpanded = on;
      run();
    });
    run();
  },
} satisfies Example;
