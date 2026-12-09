import {
  createGrid,
  createMultiRowSelection,
  type MultiSelectTrigger,
  type SelectionPlatform,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const selection = createMultiRowSelection({
      selectionMode: 'multiple',
      multiSelectTrigger: values.multiSelectTrigger as MultiSelectTrigger,
      platform: (values.platform || 'other') as SelectionPlatform,
    });
    type Row = { id: string; name: string };
    const rows: Row[] = Array.from({ length: 500 }, (_, i) => ({
      id: String(i + 1),
      name: `Employee ${i + 1}`,
    }));
    const grid = createGrid<Row>({
      batching: 'sync',
      rows,
      getRowId: (row) => row.id,
      columns: [{ id: 'name', field: 'name', header: 'Employee', width: 320 }],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Employees',
      selection: 'multiple',
      editable: [],
      isRowSelected: (id) => selection.isSelected(id),
      // Pointer selection happens on mousedown (below): Ctrl+click opens the
      // context menu on macOS and never fires a click. Keys still come through here.
      onRowActivate: (id, _row, event) => {
        if (!(event instanceof KeyboardEvent)) return;
        selection.click(id, event as unknown as MouseEvent);
        update();
      },
    });
    demo.view.gridElement.addEventListener('mousedown', (event) => {
      if (event.button !== 0) return;
      const row = (event.target as HTMLElement).closest<HTMLElement>(
        '[role=rowgroup] [role=row]',
      );
      const index = Number(row?.getAttribute('aria-rowindex')) - 1;
      if (!row || !(index >= 1)) return;
      if (selection.isModifierClick(event)) event.preventDefault();
      selection.click(String(index), event);
      update();
    });
    const counter = demo.output('Selection count', '0 selected', 'Selection');
    demo.stat('Modifier', selection.getModifierLabel());
    demo.output(
      'Modifier label',
      `Modifier: ${selection.getModifierLabel()}`,
      'Modifier',
    );
    const update = () => {
      counter.value = `${selection.getSelectedCount()} selected`;
      demo.refresh();
    };
    demo.button('Clear selection', () => {
      selection.clear();
      update();
    });
  },
} satisfies Example;
