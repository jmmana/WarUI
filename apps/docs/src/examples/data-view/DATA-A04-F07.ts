import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F07',
  title: 'Search field scoping',
  expected:
    'Only searchFields are matched. The scope selector narrows the search to one field and re-filters immediately. A nested accessor makes supplier.city searchable.',
  controls: [
    check('selector', 'Show the scope selector', true),
    check('nested', 'Include nested field accessor (supplier.city)', true),
    choice('scope', 'Scope', '', ['', 'name', 'sku', 'supplier']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['searchable', ''],
    ...(values.selector === false
      ? []
      : ([['search-scope-selector', '']] as [string, string][])),
    ...(values.scope
      ? [['search-scope', String(values.scope)] as [string, string]]
      : []),
  ],
  setup(element, values) {
    element.searchable = true;
    element.searchScopeSelector = values.selector !== false;
    element.searchScope = String(values.scope ?? '');
    element.searchFields = [
      { field: 'name', label: 'Name' },
      { field: 'sku', label: 'SKU' },
      {
        field: 'supplier',
        label: 'Supplier',
        accessor: (item) =>
          values.nested === false
            ? (item.supplier as { name: string }).name
            : `${(item.supplier as { name: string }).name} ${(item.supplier as { city: string }).city}`,
      },
    ];
    element.fieldMap = { title: 'name', subtitle: 'sku' };
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      sku: `SKU-${1000 + id * 3}`,
      price: 1000 + id,
      supplier: {
        name: `Supplier ${id % 4}`,
        city: ['Oslo', 'Lima', 'Pune'][id % 3],
      },
    }));
  },
});
