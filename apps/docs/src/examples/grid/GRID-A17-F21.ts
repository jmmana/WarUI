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
  defaultExpandedLevel: 2,
};
warGrid.viewOptions = {
  rowAttributes: (line) =>
    line.kind === 'detail'
      ? {}
      : {
          'aria-level': line.level,
          'aria-setsize': line.setsize,
          'aria-posinset': line.posinset,
          'aria-expanded': line.expandable ? String(line.expanded) : undefined,
          draggable: 'true',
        },
};
target.append(warGrid, panel);
const log = addLog('Moves');
let veto = false;
warGrid.treeApi!.on('rowDropping', (event) => {
  if (veto) event.preventDefault();
});
warGrid.treeApi!.on('rowDropped', (e) =>
  log.add(\`\${e.rowId} moved under \${e.parentId ?? 'the root'}\`),
);
addToggle('Veto moves', false, (on) => (veto = on));
const body = warGrid.view!.gridElement;
const rowOf = (event: Event) =>
  (event.target as Element).closest<HTMLElement>('[data-row-id]');
let dragged: string | undefined;
body.addEventListener('dragstart', (event) => {
  dragged = rowOf(event)?.dataset.rowId;
  event.dataTransfer?.setData('text/plain', dragged ?? '');
});
body.addEventListener('dragover', (event) => {
  const over = rowOf(event)?.dataset.rowId;
  if (dragged && over && warGrid.treeApi!.canMove(dragged, over))
    event.preventDefault();
});
body.addEventListener('drop', (event) => {
  event.preventDefault();
  const over = rowOf(event)?.dataset.rowId;
  if (dragged && over) warGrid.treeApi!.moveRow(dragged, over);
  dragged = undefined;
});
body.addEventListener(
  'keydown',
  (event) => {
    const active = warGrid.view!.getActiveCell();
    if (
      !event.ctrlKey ||
      !event.shiftKey ||
      !active ||
      !event.key.startsWith('Arrow')
    )
      return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (warGrid.treeApi!.moveByKey(active.rowId, event.key))
      warGrid.view!.focusRow(active.rowId, active.columnId);
  },
  true,
);
`;

export default {
  featureId: 'GRID-A17-F21',
  title: 'Row drag reparenting (candidate)',
  description:
    'Users can drag rows to reorder them among siblings or drop them onto another node to make it the new parent. Drop indicators show the target, and keyboard alternatives are provided. Moves are validated to prevent cycles, and a cancellable event lets the application persist the change.',
  expectedBehavior:
    'Drag a row onto another to make it a child, or press Ctrl+Shift with the arrow keys. A node can never move inside itself.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowDragReparent',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'onRowDragMove',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'onRowDropping (cancellable)',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
    {
      kind: 'Option',
      name: 'onRowDropped',
      description:
        'Specified name. Available today through the `treeData` and `detail` properties of `<war-grid>`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountTreeDemo(target, {
      view: {
        rowAttributes: (line) =>
          line.kind === 'detail'
            ? {}
            : {
                'aria-level': line.level,
                'aria-setsize': line.setsize,
                'aria-posinset': line.posinset,
                'aria-expanded': line.expandable
                  ? String(line.expanded)
                  : undefined,
                draggable: 'true',
              },
      },
    });
    const log = demo.log('Moves');
    let veto = false;
    kit.on('rowDropping', (event) => {
      if (veto) event.preventDefault();
    });
    kit.on('rowDropped', (e) =>
      log.add(`${e.rowId} moved under ${e.parentId ?? 'the root'}`),
    );
    demo.toggle('Veto moves', false, (on) => (veto = on));
    const body = demo.view.gridElement;
    const rowOf = (event: Event) =>
      (event.target as Element).closest<HTMLElement>('[data-row-id]');
    let dragged: string | undefined;
    body.addEventListener('dragstart', (event) => {
      dragged = rowOf(event)?.dataset.rowId;
      event.dataTransfer?.setData('text/plain', dragged ?? '');
    });
    body.addEventListener('dragover', (event) => {
      const over = rowOf(event)?.dataset.rowId;
      if (dragged && over && kit.canMove(dragged, over)) event.preventDefault();
    });
    body.addEventListener('drop', (event) => {
      event.preventDefault();
      const over = rowOf(event)?.dataset.rowId;
      if (dragged && over) kit.moveRow(dragged, over);
      dragged = undefined;
    });
    body.addEventListener(
      'keydown',
      (event) => {
        const active = demo.view.getActiveCell();
        if (
          !event.ctrlKey ||
          !event.shiftKey ||
          !active ||
          !event.key.startsWith('Arrow')
        )
          return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (kit.moveByKey(active.rowId, event.key))
          demo.view.focusRow(active.rowId, active.columnId);
      },
      true,
    );
  },
} satisfies Example;
