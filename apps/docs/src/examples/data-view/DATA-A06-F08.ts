import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F08',
  title: 'Virtualized grid (card) layout',
  expected:
    'The column count follows the width of the list, the smallest card width and the gap, and only the visible lines of cards are rendered. The first visible card stays in view after a reflow. Arrows, Home, End and the page keys move across the cards.',
  controls: [
    choice('min', 'Min item width', '180', ['120', '180', '260']),
    choice('columns', 'Columns', 'auto', ['auto', '2', '4']),
    choice('gap', 'Gap', '12', ['4', '12', '32']),
    choice('width', 'Container width', '100%', ['100%', '600px', '360px']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemHeight: 160, overscan: 2 };
    element.minItemWidth = Number(values.min);
    element.gap = `${values.gap}px`;
    element.style.display = 'block';
    element.style.inlineSize = String(values.width);
    element.responsiveMode = values.columns === 'auto' ? 'container' : 'none';
    if (values.columns !== 'auto') element.gridColumns = Number(values.columns);
    // Arrows in two directions, Home, End and the page keys.
    element.a11y = {};
    element.data = Array.from({ length: 120000 }, (_, id) => ({
      id,
      name: `Photo ${id + 1}`,
    }));
  },
});
