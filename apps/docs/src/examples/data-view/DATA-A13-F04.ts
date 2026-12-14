import { dataviewExample } from '../../lib/data-view-example.js';
import { wrapperSourceOk } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F04',
  title: 'Angular Adapter',
  expected:
    'The generated Angular wrapper binds inputs and outputs to the element.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    button('Check wrapper source', () =>
      log(String(wrapperSourceOk('class WarDataView {} // data'))),
    );
    void element;
  },
});
