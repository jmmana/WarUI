import { selectSlotParity } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F28',
  'Cross-framework slot composition parity',
  'Compares the output of four frameworks for the same template.',
  {
    attributes: [['label', 'Cross-framework slot composition parity']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectSlotParity({
          react: '<i>1</i>',
          vue: '<i>1</i>',
          angular: '<i>1</i>',
          wc: '<i>1</i>',
        }),
      ),
  },
);
