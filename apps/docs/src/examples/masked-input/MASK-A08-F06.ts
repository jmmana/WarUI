import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A08-F06',
  'State attributes for styling',
  'State is reflected as data attributes for styling.',
  {
    fields: [[['mask', '99']]],
    readout: ([f]) =>
      `filled=${f!.hasAttribute('data-filled')} completion=${f!.dataset['completion']}`,
    check: { type: '12', expect: 'filled=true completion=complete' },
  },
);
