import { dataviewExample } from '../../lib/data-view-example.js';
import {
  createPreview,
  createSelect,
  createToggle,
  setTable,
} from '../../lib/data-view-state-demo.js';

const DELIMITERS = { comma: ',', semicolon: ';', tab: '\t' } as const;

export default dataviewExample({
  id: 'DATA-A12-F04',
  title: 'CSV Export',
  expected:
    'Values with delimiters, quotes or line breaks are quoted and their quotes doubled. With formula escaping on, cells that start with =, +, -, @, tab or return get a single quote. Download saves orders.csv.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, [
      { id: 1, customer: 'Smith, Ann', note: 'Said "urgent"', total: 12.5 },
      { id: 2, customer: 'Łukasz 🙂', note: 'two\nlines', total: 30 },
      { id: 3, customer: 'עברית', note: '=SUM(A1:A9)', total: 7 },
    ]);
    element.stateOptions = {};
    const delimiter = createSelect(element, 'Delimiter', Object.keys(DELIMITERS));
    const bom = createToggle(element, 'BOM');
    const quoteAll = createToggle(element, 'Quote all');
    const escape = createToggle(element, 'Escape formulas', true);
    const preview = createPreview(element, 'CSV text');
    const run = (download: boolean) =>
      element.exportData({
        format: 'csv',
        download,
        csvOptions: {
          delimiter: DELIMITERS[delimiter.value as keyof typeof DELIMITERS],
          bom: bom.checked,
          quoteAll: quoteAll.checked,
          escapeFormulas: escape.checked,
          fileName: 'orders',
        },
      });
    button('Preview', () => {
      preview.textContent = run(false)?.content ?? '';
    });
    button('Download the orders as CSV', () => {
      const result = run(true);
      log(result ? `Exported ${result.rowCount} rows to CSV` : 'cancelled');
    });
  },
});
