import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F06',
  title: 'Currency formatting with per-row currency',
  expected:
    'Each row formats with its own currency code at the ISO precision. A missing or invalid code shows the plain number with a localized marker.',
  controls: [
    choice('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP', 'fr-FR']),
    choice('display', 'currencyDisplay', 'symbol', ['symbol', 'code', 'name']),
  ],
  attributes: (values) => [
    ['layout', 'table'],
    ['locale', String(values.locale)],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'name', header: 'Item' },
      {
        field: 'price',
        header: 'Price',
        format: 'currency',
        currencyField: 'cur',
        currencyDisplay: values.display as 'code',
        align: 'end',
      },
    ];
    element.data = [
      { id: 1, name: 'Coffee', price: 1234.5, cur: 'EUR' },
      { id: 2, name: 'Tea', price: 1500, cur: 'JPY' },
      { id: 3, name: 'Oil', price: 12.345, cur: 'KWD' },
      { id: 4, name: 'Gift', price: 9.5, cur: 'bad' },
    ];
  },
});
