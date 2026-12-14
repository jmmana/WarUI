import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F05',
  title: '2D arrow navigation in card grids',
  expected:
    'Arrows move spatially. Down from a column with no item below lands on the last item. The column count follows the rendered layout and aria-rowindex and aria-colindex match the visual position.',
  controls: [
    choice('wrap', 'keyboardWrap', 'off', ['off', 'row', 'on']),
    choice('direction', 'direction', 'ltr', ['ltr', 'rtl']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.setAttribute('dir', values.direction ?? 'ltr');
    element.a11y = {
      label: 'Photos',
      keyboardWrap:
        values.wrap === 'on' ? true : values.wrap === 'row' ? 'row' : false,
    };
    element.addEventListener('war-active-item-change', (event) =>
      log(
        `active ${String((event as CustomEvent).detail.key)} of ${element.getColumnCount()} columns`,
      ),
    );
    element.data = Array.from({ length: 23 }, (_, id) => ({
      id,
      name: `Photo ${id + 1}`,
    }));
  },
});
