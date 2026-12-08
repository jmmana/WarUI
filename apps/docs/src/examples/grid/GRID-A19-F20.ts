import { moveRowsById, attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachRowDrag,
  defineWarGrid,
  moveRowsById,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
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
warGrid.label = 'Tickets';
warGrid.rowData = pageRows.slice(0, 12);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid, panel);
const log = addLog('Server log');
let accept = true;
addToggle('Server accepts', true, (on) => (accept = on));
attachRowDrag(warGrid.view!.gridElement, {
  onDrop: ({ rowIds, targetId, position }) => {
    if (!targetId) return;
    log.add(\`PATCH order: \${rowIds.join(', ')} \${position} \${targetId}\`);
    setTimeout(() => {
      if (!accept) return log.add('rejected, order unchanged');
      warGrid.api?.setRows(
        moveRowsById(
          warGrid.api!.getVisibleRows(),
          (row) => row.id,
          rowIds,
          targetId,
          position,
        ),
      );
      log.add('saved');
    }, 300);
  },
});
`;

export default {
  featureId: 'GRID-A19-F20',
  title: 'Unmanaged drag with server persistence',
  description:
    'Emits drag events with source and target information without changing the order, so the application decides and persists the result. This fits server-driven ordering and optimistic updates with rollback.',
  expectedBehavior:
    'A drop sends a request; the order changes only after the simulated server accepts it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRowDrag',
      description: 'onDrop reports the move',
    },
    {
      kind: 'Option',
      name: 'the application decides what changes.',
      description: '',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 12),
    });
    const log = demo.log('Server log');
    let accept = true;
    demo.toggle('Server accepts', true, (on) => (accept = on));
    attachRowDrag(demo.view.gridElement, {
      onDrop: ({ rowIds, targetId, position }) => {
        if (!targetId) return;
        log.add(`PATCH order: ${rowIds.join(', ')} ${position} ${targetId}`);
        setTimeout(() => {
          if (!accept) return log.add('rejected, order unchanged');
          grid.setRows(
            moveRowsById(
              grid.getVisibleRows(),
              (row) => row.id,
              rowIds,
              targetId,
              position,
            ),
          );
          log.add('saved');
        }, 300);
      },
    });
  },
} satisfies Example;
