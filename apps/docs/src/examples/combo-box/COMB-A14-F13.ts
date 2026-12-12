import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { conformanceMatrix } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A14-F13',
  'Cross-Adapter Behavioural Conformance Suite',
  'The same scenarios run against every adapter driver and the matrix shows pass or fail per cell.',
  [],
  { panel: (doc, box) => conformanceMatrix(doc, box) },
);
