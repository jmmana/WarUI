import { dataviewExample } from '../../lib/data-view-example.js';
import { wrapperSourceOk } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F05',
  title: 'Vue Adapter',
  expected:
    'The generated Vue wrapper supports v-model style props and scoped slots.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    button('Check wrapper source', () =>
      log(String(wrapperSourceOk('const WarDataView = {} // data'))),
    );
    void element;
  },
});
