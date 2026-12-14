import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F11',
  title: 'Grid and card tile layout',
  expected:
    'Tiles reflow with the available width or a fixed column count; columnCountChange reports changes.',
  controls: [
    {
      name: 'columns',
      label: 'Columns (0 = auto)',
      type: 'number',
      default: 0,
    },
    { name: 'min', label: 'Min tile width', type: 'number', default: 160 },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(12);
    list.layout = 'grid';
    list.gridOptions = {
      columns: Number(values.columns) || undefined,
      minTileWidth: Number(values.min),
      gap: 8,
    };
    list.addEventListener('columnCountChange', (event) =>
      log(
        `columns ${(event as CustomEvent<{ columns: number }>).detail.columns}`,
      ),
    );
  },
});
