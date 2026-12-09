import {
  createGrid,
  createRowSelection,
  isInteractiveTarget,
  type RowSelectionMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const selection = createRowSelection({
  selectionMode: 'single',
  allowDeselectOnClick: false,
  onSelectionChange: (keys) => showDetail(keys[0]),
});
grid.addEventListener('click', (event) => {
  const row = event.target.closest('[role=row][data-key]');
  if (row && !isInteractiveTarget(event.target, row)) selection.click(row.dataset.key);
});
row.setAttribute('aria-selected', selection.getAriaSelected(key));`;

export default {
  featureId: 'GRID-A11-F01',
  title: 'Single row selection by click',
  description:
    'Select exactly one row by clicking it. Selecting another row replaces the previous selection.',
  expectedBehavior:
    'Clicking a row highlights it and updates the detail panel. Clicking another row moves the highlight. With allowDeselectOnClick on, clicking the selected row clears it. Buttons inside a row do not change the selection.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'selectionMode',
      description: "'none' or 'single'.",
    },
    {
      kind: 'Option',
      name: 'rowKey',
      description: 'Field or function that supplies the row key.',
    },
    {
      kind: 'State',
      name: 'selectedRowKeys',
      description: 'Holds at most one key.',
    },
    {
      kind: 'Callback',
      name: 'onSelectionChange',
      description: 'Receives the selected keys after a change.',
    },
    {
      kind: 'Option',
      name: 'allowDeselectOnClick',
      description: 'Clicking the selected row clears the selection.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    interface Ticket {
      id: string;
      subject: string;
      action: string;
    }
    const tickets: Ticket[] = Array.from({ length: 50 }, (_, i) => ({
      id: `T-${i + 1}`,
      subject: `Subject ${i + 1}`,
      action: 'Open',
    }));
    const grid = createGrid<Ticket>({
      batching: 'sync',
      getRowId: (row) => row.id,
      rows: tickets,
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 110 },
        { id: 'subject', field: 'subject', header: 'Subject', width: 200 },
        { id: 'action', field: 'action', header: 'Action', width: 110 },
      ],
    });
    let highlight = true;
    let opened: HTMLOutputElement | undefined;
    let detail: HTMLOutputElement | undefined;
    const selection = createRowSelection({
      onSelectionChange: () => paint(),
    });
    function paint(): void {
      const keys = selection.getSelectedRowKeys();
      const ticket = tickets.find((t) => t.id === keys[0]);
      if (detail)
        detail.value = ticket
          ? `${ticket.id}: ${ticket.subject}`
          : 'Nothing selected';
      demo.refresh();
    }
    const demo = mountGridDemo<Ticket>(target, {
      grid,
      label: 'Tickets',
      height: 260,
      selection: 'single',
      editable: [],
      hideStatus: true,
      rowId: (row) => row.id,
      isRowSelected: (rowId) =>
        highlight && selection.getAriaSelected(rowId) === 'true',
      onRowActivate(rowId, _row, event) {
        const origin = event.target as Element;
        if (origin.closest('button')) return;
        const rowEl = origin.closest('[role=row]');
        if (rowEl && isInteractiveTarget(event.target, rowEl as HTMLElement))
          return;
        selection.click(rowId);
      },
      renderCell(host, row, columnId) {
        if (columnId !== 'action') return false;
        const open = host.ownerDocument.createElement('button');
        open.type = 'button';
        open.textContent = 'Open';
        open.setAttribute('aria-label', `Open ${row.id}`);
        open.addEventListener('click', () => {
          if (opened) opened.value = `Opened ${row.id}`;
        });
        host.append(open);
        return true;
      },
    });
    demo.root
      .querySelector('[role=grid]')
      ?.setAttribute('aria-multiselectable', 'false');
    demo.select(
      'Selection mode',
      [
        ['none', 'none'],
        ['single', 'single'],
      ],
      (value) => selection.setSelectionMode(value as RowSelectionMode),
      'single',
    );
    demo.toggle('Allow deselect on click', false, (checked) =>
      selection.setAllowDeselectOnClick(checked),
    );
    demo.toggle('Show selected-row highlight', true, (checked) => {
      highlight = checked;
      demo.refresh();
    });
    opened = demo.output('Row action', '', 'Row action');
    detail = demo.output('Ticket detail', 'Nothing selected', 'Ticket');
  },
} satisfies Example;
