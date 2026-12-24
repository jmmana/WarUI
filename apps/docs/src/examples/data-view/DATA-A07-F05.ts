import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F05',
  title: 'Checkbox selection mode',
  expected:
    'Each item has a checkbox. Clicking it toggles the item and Shift extends a range.',
  controls: [
    choice('checkboxPosition', 'Checkbox position', 'start', [
      'start',
      'end',
      'overlay-on-hover',
    ]),
    choice('clickSelectsInCheckboxMode', 'Body click selects', 'off', [
      'on',
      'off',
    ]),
    choice('layout', 'Layout', 'list', ['list', 'grid']),
  ],
  attributes: (values) => [['layout', String(values.layout)]],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      checkboxPosition: values.checkboxPosition as
        'start' | 'end' | 'overlay-on-hover',
      clickSelectsInCheckboxMode: values.clickSelectsInCheckboxMode === 'on',
    };
    element.data = Array.from({ length: 25 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});
