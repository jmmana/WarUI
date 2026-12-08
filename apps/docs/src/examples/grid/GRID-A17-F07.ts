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
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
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
let mode: 'ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict' =
  'ancestors';
let query = '';
const frame = document.createElement('div');
target.append(frame);
const build = () => {
  frame.replaceChildren();
  const warGrid = document.createElement('war-grid') as WarGridElement<any>;
  warGrid.label = 'Organization';
  warGrid.rowData = createTree();
  warGrid.columns = treeColumns;
  warGrid.treeData = {
    getParentId: (row: any) => row.parentId,
    treeFilterMode: mode,
    defaultExpandedLevel: 1,
  };
  frame.append(warGrid);
  warGrid.treeApi!.setQuickFilter(query);
  addInput('Filter', { type: 'search', value: query }, (value) => {
    query = value;
    warGrid.treeApi!.setQuickFilter(value);
  });
  addSelect(
    'Mode',
    [
      ['ancestors', 'Ancestors'],
      ['ancestorsAndDescendants', 'Ancestors and descendants'],
      ['leavesOnly', 'Leaves only'],
      ['strict', 'Strict'],
    ],
    (value) => {
      mode = value as typeof mode;
      build();
    },
  );
};
build();
`;

export default {
  featureId: 'GRID-A17-F07',
  title: 'Tree filtering that keeps ancestors visible',
  description:
    'Filters tree rows while keeping the ancestors of matching rows visible, so every match keeps its context. Optional modes also include the descendants of matches and auto-expand the paths to them. Matching text is highlighted.',
  expectedBehavior:
    'Type a name: matches keep their ancestors, shown in italics, and the matching text is highlighted. Clearing restores what was open.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "treeFilterMode ('ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict')",
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'autoExpandFilteredPaths',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'quickFilterText',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'isRowFilterMatch',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let mode:
      'ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict' =
      'ancestors';
    let query = '';
    const frame = document.createElement('div');
    target.append(frame);
    const build = () => {
      frame.replaceChildren();
      const { kit, demo } = mountTreeDemo(frame, {
        tree: { treeFilterMode: mode, defaultExpandedLevel: 1 },
      });
      kit.setQuickFilter(query);
      demo.input('Filter', { type: 'search', value: query }, (value) => {
        query = value;
        kit.setQuickFilter(value);
      });
      demo.select(
        'Mode',
        [
          ['ancestors', 'Ancestors'],
          ['ancestorsAndDescendants', 'Ancestors and descendants'],
          ['leavesOnly', 'Leaves only'],
          ['strict', 'Strict'],
        ],
        (value) => {
          mode = value as typeof mode;
          build();
        },
      );
    };
    build();
  },
} satisfies Example;
