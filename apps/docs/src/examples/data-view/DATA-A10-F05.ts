import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F05',
  title: 'Intl number formatting for values',
  expected:
    'A column with format "number" shows Intl.NumberFormat output for the locale and numbering system. Raw values stay untouched in the data.',
  controls: [
    choice('locale', 'locale', 'en-US', [
      'en-US',
      'de-DE',
      'fr-FR',
      'hi-IN',
      'ar-EG',
    ]),
    choice('nu', 'numberingSystem', 'latn', ['latn', 'arab', 'deva']),
  ],
  attributes: (values) => [
    ['layout', 'table'],
    ['locale', String(values.locale)],
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    element.formatting = { numberingSystem: String(values.nu) };
    element.rowColumns = [
      { field: 'name', header: 'Name' },
      { field: 'qty', header: 'Quantity', format: 'number', align: 'end' },
    ];
    element.data = [
      { id: 1, name: 'Bolts', qty: 1234567.891 },
      { id: 2, name: 'Nuts', qty: null },
      { id: 3, name: 'Washers', qty: Number.NaN },
    ];
    log(
      `first cell: ${String(element.cellValue(element.data[0] as never, element.rowColumns[1]!))}`,
    );
  },
});
