import { currencyDemo, state } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A03-F03',
  'Step and multiples',
  'The amount must be a multiple of the step, or is snapped to it.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['step-multiple', '0.05'],
      ],
    ],
    controls: [
      { name: 'snap', label: 'Snap to step', type: 'checkbox', default: false },
    ],
    props: (v) => ({ snapToStep: Boolean(v['snap']) }),
    readout: state,
    check: { type: '1.02', expect: 'Use a multiple of $0.05' },
  },
);
