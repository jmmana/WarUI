import {
  createRowSelection,
  isInteractiveTarget,
  type RowSelectionMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const tickets = Array.from({ length: 50 }, (_, i) => ({
      id: `T-${i + 1}`,
      subject: `Subject ${i + 1}`,
    }));
    const mode = doc.createElement('select');
    for (const v of ['none', 'single']) mode.add(new Option(v, v));
    mode.value = 'single';
    const modeLabel = doc.createElement('label');
    modeLabel.append('Selection mode ', mode);
    const deselect = doc.createElement('input');
    deselect.type = 'checkbox';
    const deselectLabel = doc.createElement('label');
    deselectLabel.append(deselect, ' Allow deselect on click');
    const highlight = doc.createElement('input');
    highlight.type = 'checkbox';
    highlight.checked = true;
    const highlightLabel = doc.createElement('label');
    highlightLabel.append(highlight, ' Show selected-row highlight');
    const opened = doc.createElement('p');
    opened.setAttribute('role', 'status');
    opened.setAttribute('aria-label', 'Row action');
    const detail = doc.createElement('div');
    detail.setAttribute('role', 'region');
    detail.setAttribute('aria-label', 'Ticket detail');
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Tickets');
    grid.setAttribute('aria-multiselectable', 'false');
    grid.style.cssText = 'max-height:240px;overflow:auto';

    const rowEls = new Map<string, HTMLElement>();
    const selection = createRowSelection({
      onSelectionChange: () => paint(),
    });
    function paint(): void {
      const keys = selection.getSelectedRowKeys();
      for (const [key, row] of rowEls) {
        const value = selection.getAriaSelected(key);
        if (value === undefined) row.removeAttribute('aria-selected');
        else row.setAttribute('aria-selected', value);
        row.style.background =
          highlight.checked && value === 'true' ? '#3b82f655' : '';
      }
      const ticket = tickets.find((t) => t.id === keys[0]);
      detail.textContent = ticket
        ? `${ticket.id}: ${ticket.subject}`
        : 'Nothing selected';
    }

    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    for (const name of ['Id', 'Subject', 'Action']) {
      const th = doc.createElement('span');
      th.setAttribute('role', 'columnheader');
      th.style.cssText = 'display:inline-block;width:8em';
      th.textContent = name;
      head.append(th);
    }
    grid.append(head);
    for (const ticket of tickets) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.dataset.key = ticket.id;
      for (const text of [ticket.id, ticket.subject]) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        cell.style.cssText = 'display:inline-block;width:8em';
        cell.textContent = text;
        row.append(cell);
      }
      const actionCell = doc.createElement('span');
      actionCell.setAttribute('role', 'gridcell');
      actionCell.style.cssText = 'display:inline-block;width:8em';
      const open = doc.createElement('button');
      open.type = 'button';
      open.textContent = 'Open';
      open.setAttribute('aria-label', `Open ${ticket.id}`);
      open.addEventListener('click', () => {
        opened.textContent = `Opened ${ticket.id}`;
      });
      actionCell.append(open);
      row.append(actionCell);
      rowEls.set(ticket.id, row);
      grid.append(row);
    }
    grid.addEventListener('click', (event) => {
      const row = (event.target as Element).closest<HTMLElement>(
        '[role=row][data-key]',
      );
      if (!row || isInteractiveTarget(event.target, row)) return;
      selection.click(row.dataset.key ?? '');
    });
    mode.addEventListener('change', () =>
      selection.setSelectionMode(mode.value as RowSelectionMode),
    );
    deselect.addEventListener('change', () => {
      selection.setAllowDeselectOnClick(deselect.checked);
    });
    highlight.addEventListener('change', paint);
    target.append(
      modeLabel,
      deselectLabel,
      highlightLabel,
      opened,
      grid,
      detail,
    );
    paint();
  },
} satisfies Example;
