import {
  createMultiRowSelection,
  type MultiSelectTrigger,
  type SelectionPlatform,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const selection = createMultiRowSelection({
  selectionMode: 'multiple',
  multiSelectTrigger: 'modifier',
});
row.addEventListener('click', (event) => selection.click(key, event));`;

export default {
  featureId: 'GRID-A11-F02',
  title: 'Multi-row selection with Ctrl/Cmd toggle',
  description:
    'Select several non-adjacent employees with Ctrl or Cmd, or toggle by plain click.',
  expectedBehavior:
    'A plain click selects only the clicked row. Ctrl/Cmd+click toggles a row. In click mode every plain click toggles. The counter updates live.',
  controls: [
    {
      name: 'multiSelectTrigger',
      label: 'Multi-select trigger',
      type: 'select',
      default: 'modifier',
      options: [
        { label: 'Modifier', value: 'modifier' },
        { label: 'Click', value: 'click' },
      ],
    },
    {
      name: 'platform',
      label: 'Platform modifier',
      type: 'select',
      default: 'other',
      options: [
        { label: 'Ctrl (Windows / Linux)', value: 'other' },
        { label: 'Cmd (macOS)', value: 'mac' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createMultiRowSelection',
      description: 'Creates the multi-row selection state machine.',
    },
    {
      kind: 'Property',
      name: 'multiSelectTrigger',
      type: "'modifier' | 'click'",
      description: 'Which click toggles a row.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const selection = createMultiRowSelection({
      selectionMode: 'multiple',
      multiSelectTrigger: values.multiSelectTrigger as MultiSelectTrigger,
      platform: (values.platform || 'other') as SelectionPlatform,
    });
    const preview = doc.createElement('p');
    preview.textContent = `Modifier: ${selection.getModifierLabel()}`;
    const counter = doc.createElement('p');
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-label', 'Selection count');
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Employees');
    grid.setAttribute('aria-multiselectable', 'true');
    const rows: [string, HTMLElement][] = [];
    const refresh = () => {
      counter.textContent = `${selection.getSelectedCount()} selected`;
      for (const [key, row] of rows)
        row.setAttribute('aria-selected', String(selection.isSelected(key)));
    };
    for (let n = 1; n <= 100; n++) {
      const key = String(n);
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-label', `Employee ${n}`);
      row.style.cursor = 'pointer';
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.textContent = `Employee ${n}`;
      row.append(cell);
      // Selecting on mousedown also works when Ctrl+click would otherwise
      // open the context menu instead of firing a click (macOS browsers).
      row.addEventListener('mousedown', (event) => {
        if (event.button !== 0) return;
        if (selection.isModifierClick(event)) event.preventDefault();
        selection.click(key, event);
        refresh();
      });
      rows.push([key, row]);
      grid.append(row);
    }
    const clear = doc.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Clear selection';
    clear.addEventListener('click', () => {
      selection.clear();
      refresh();
    });
    refresh();
    target.append(preview, clear, counter, grid);
  },
} satisfies Example;
