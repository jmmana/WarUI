import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { benchmarkPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A11-F20',
  'Benchmark Runner',
  'Run seeded filter and render scenarios and export the results as JSON or CSV.',
  [['label', 'Country']],
  { panel: (doc, box) => benchmarkPanel(doc) },
);
