import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F08',
  'Strict Option Matching for Free-Text Input',
  'strict marks typed text that matches no option as invalid and keeps it for correction.',
  [
    ['strict', true],
    ['blur-behavior', 'keep'],
  ],
);
