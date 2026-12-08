import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F10',
  'Test hooks and stable selectors',
  'Stable test identifiers, a state snapshot and the recent event log.',
  {
    fields: [
      [
        ['mask', '99'],
        ['data-testid', 'pin'],
      ],
    ],
    readout: ([f]) =>
      `${root(f!).querySelector('input')?.dataset['testid']} ${f!.getState().state} ${f!.eventLog.at(-1)}`,
    check: { type: '12', expect: /pin-input complete war-/ },
  },
);
