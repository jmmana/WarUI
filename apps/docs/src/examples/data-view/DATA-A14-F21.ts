import { dataviewExample } from '../../lib/data-view-example.js';
import {
  DATA_VIEW_DEPENDENCIES,
  watchRequests,
} from '../../lib/data-view-network.js';
import { products } from '../../lib/data-view-demo.js';

const REPOSITORY = 'https://github.com/jmmana/warui/blob/main/';

export default dataviewExample({
  id: 'DATA-A14-F21',
  title: 'No telemetry, no licence keys',
  expected:
    'Every interaction, including the full script, leaves the request count at zero: the data is local. The dependencies listed have licences compatible with Apache-2.0. The monitor counts the requests of this demo only.',
  controls: [],
  attributes: () => [
    ['searchable', true],
    ['selection-mode', 'multiple'],
  ],
  setup(element, _values, log, button) {
    const doc = element.ownerDocument;
    let count = 0;
    const show = () => log(`Outbound requests: ${count}`);
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    element.data = products(20);
    button('Run full interaction script', () => {
      const restore = watchRequests(() => {
        count += 1;
        show();
      });
      element.setSort({ field: 'price', direction: 'desc' });
      element.setSearch('Product 1', 'user');
      element.selectItem(1);
      element.setLayout('grid', 'user');
      element.setLayout('list', 'user');
      element.setSearch('', 'user');
      void element.whenSettled().then(() => {
        restore();
        show();
      });
    });
    button('Clear monitor', () => {
      count = 0;
      show();
    });
    const table = doc.createElement('table');
    table.innerHTML =
      '<caption>Dependency licences</caption><thead><tr><th scope="col">Package</th><th scope="col">Licence</th></tr></thead>';
    const body = table.createTBody();
    for (const { name, licence } of DATA_VIEW_DEPENDENCIES) {
      const row = body.insertRow();
      row.insertCell().textContent = name;
      row.insertCell().textContent = licence;
    }
    const links = doc.createElement('p');
    for (const file of ['LICENSE', 'NOTICE']) {
      const link = doc.createElement('a');
      link.href = `${REPOSITORY}${file}`;
      link.textContent = file;
      links.append(link, ' ');
    }
    element.after(table, links);
    show();
  },
});
