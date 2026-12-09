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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Organization';
warGrid.rowData = createTree();
warGrid.columns = treeColumns;
warGrid.treeData = {
  getParentId: (row: any) => row.parentId,
  defaultExpandedLevel: 1,
};
target.append(warGrid, panel);
const log = addLog('Tree events');
let locked = false;
warGrid.treeApi!.on('rowExpanding', (event) => {
  if (locked && event.rowId === 'd1') event.preventDefault();
});
warGrid.treeApi!.on('rowExpanded', (e) =>
  log.add(\`expanded \${e.rowId} (level \${e.level}, \${e.source})\`),
);
warGrid.treeApi!.on('rowCollapsed', (e) =>
  log.add(\`collapsed \${e.rowId} (level \${e.level}, \${e.source})\`),
);
addButton('Expand all', () => warGrid.treeApi!.expandAll());
addButton('Collapse all', () => warGrid.treeApi!.collapseAll());
addButton('Expand to level 2', () => warGrid.treeApi!.expandToLevel(2));
addButton('Open team 2.3', () => warGrid.treeApi!.expandRow('d1t2'));
addToggle('Block Sales', false, (on) => (locked = on));
`;

export default {
  featureId: 'GRID-A17-F04',
  title: 'Expand and collapse API with events',
  description:
    'Provides programmatic control over expansion: expand or collapse a node, expand all, collapse all, and expand to a given depth. It also emits before/after events, and the before event can cancel the change. Applications use this to drive toolbars and deep links.',
  expectedBehavior:
    'Expand or collapse from code, listen to the events and block the Sales department from opening.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'expandRow',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'collapseRow',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'toggleRow',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'expandAll',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      tree: { defaultExpandedLevel: 1 },
    });
    const log = demo.log('Tree events');
    let locked = false;
    kit.on('rowExpanding', (event) => {
      if (locked && event.rowId === 'd1') event.preventDefault();
    });
    kit.on('rowExpanded', (e) =>
      log.add(`expanded ${e.rowId} (level ${e.level}, ${e.source})`),
    );
    kit.on('rowCollapsed', (e) =>
      log.add(`collapsed ${e.rowId} (level ${e.level}, ${e.source})`),
    );
    demo.button('Expand all', () => kit.expandAll());
    demo.button('Collapse all', () => kit.collapseAll());
    demo.button('Expand to level 2', () => kit.expandToLevel(2));
    demo.button('Open team 2.3', () => kit.expandRow('d1t2'));
    demo.toggle('Block Sales', false, (on) => (locked = on));
  },
} satisfies Example;
