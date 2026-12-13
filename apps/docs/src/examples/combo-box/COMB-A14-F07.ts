import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { harnessConsole } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A14-F07',
  'Published Component Test Harness',
  'WarComboBoxHarness hides the shadow DOM behind async methods. Pick a method, run it, and the real component is driven and the result printed.',
  [
    ['test-id', 'country'],
    ['multiple', true],
  ],
  { panel: (doc, box) => harnessConsole(doc, box) },
);
