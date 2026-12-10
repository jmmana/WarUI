import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { recorderPanel } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A14-F21',
  'Interaction Recorder that Generates Tests',
  'Record what you do, then export it as a harness unit test or a page-object test with assertions on the final state.',
  [
    ['test-id', 'country'],
    ['multiple', true],
  ],
  { panel: (doc, box) => recorderPanel(doc, box) },
);
