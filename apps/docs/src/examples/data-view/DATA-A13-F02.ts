import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataViewElement } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F02',
  title: 'Web Components Adapter',
  expected:
    'The native war-data-view element is configured through properties and emits DOM events.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    button('Create element', () => {
      const created = createDataViewElement({ layout: 'grid' });
      log(created.localName + ' layout=' + String((created as { layout?: string }).layout));
    });
    void element;
  },
});
