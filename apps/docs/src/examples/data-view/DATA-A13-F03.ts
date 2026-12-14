import { dataviewExample } from '../../lib/data-view-example.js';
import { wrapperSourceOk } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F03',
  title: 'React Adapter',
  expected:
    'The generated React wrapper registers war-data-view and exposes typed props and events.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    button('Check wrapper source', () =>
      log(String(wrapperSourceOk('export function WarDataView() {} // data'))),
    );
    void element;
  },
});
