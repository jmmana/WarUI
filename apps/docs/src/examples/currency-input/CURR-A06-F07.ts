import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A06-F07',
  'Controlled and uncontrolled value',
  'A controlled field only reports changes; the host decides the value. The other keeps its own.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['controlled', true],
        ['value', '1'],
        ['label', 'Controlled'],
      ],
      [
        ['locale', 'en-US'],
        ['value', '2'],
        ['label', 'Uncontrolled'],
      ],
    ],
    setup: ([a], _, { report }) => {
      a!.addEventListener('war-change', (event) => {
        const next = (event as CustomEvent<{ value: number }>).detail.value;
        if (next <= 100) a!.value = next;
        else report(`host refused ${next}`);
      });
    },
    readout: ([a, b]) => `controlled=${a!.value} own=${b!.value}`,
    check: { type: '50', expect: 'controlled=50 own=2' },
  },
);
