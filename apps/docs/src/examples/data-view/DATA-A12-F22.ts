import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F22',
  title: 'Shareable Links and Untrusted State Validation',
  expected:
    'getShareLink encodes the shared slices, optionally compressed. Opening it applies only validated state. Disallowed columns, oversized pages and failed validate fire war-state-rejected.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'id', header: 'ID' },
      { field: 'name', header: 'Name' },
    ];
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.stateOptions = {
      validation: { allowedColumns: ['id', 'name'], maxPageSize: 100 },
    };
    element.addEventListener('war-state-rejected', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Create link', async () =>
      log(await element.getShareLink({ compress: true })),
    );
    button(
      'Apply tampered link',
      () => void element.applyShareLink('http://localhost/?view=j.bad'),
    );
  },
});
