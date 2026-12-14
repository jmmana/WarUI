import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F01',
  title: 'Local array binding',
  expected:
    'The row count and load state update immediately when the local array changes.',
  controls: [choice('count', 'Row count', '50', ['0', '5', '50', '5000'])],
  setup(element, values, log, button) {
    element.keyField = 'id';

    let revision = 0;
    const replace = () => {
      element.data = products(Number(values.count), ++revision);
    };
    element.onDataChange = (count) =>
      log(`${element.loadState}: ${count} items`);
    replace();
    button('Replace array', replace);
    button('Set data to null', () => {
      element.data = null;
    });
  },
});
