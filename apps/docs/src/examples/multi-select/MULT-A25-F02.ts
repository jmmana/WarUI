import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msTestId } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F02',
  'Configurable Test ID Prefix and Opt-out',
  'The test id prefix is configurable and an empty prefix opts out.',
  [],
  {
    actions: [
      ['Default', (f) => msTestId('input')],
      ['Custom', (f) => msTestId('input', 'checkout')],
      ['Opt out', (f) => String(msTestId('input', ''))],
    ],
  },
);
