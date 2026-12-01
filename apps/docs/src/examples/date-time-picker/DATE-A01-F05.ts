import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F05',
  title: 'Epoch number values (ms or seconds)',
  description:
    'Values are numbers counted from 1970-01-01T00:00:00Z in milliseconds or seconds.',
  expectedBehavior:
    'Emitted values are finite numbers in the chosen unit. In seconds mode they are integers (the sub-second part is dropped). Negative epochs work. NaN, Infinity and non-numbers are invalid.',
  controls: [select('epochUnit', 'epochUnit', 'ms', ['ms', 's'])],
  api: [
    {
      kind: 'Property',
      name: 'valueType',
      type: "'epoch'",
      description: 'Use epoch numbers.',
    },
    {
      kind: 'Property',
      name: 'epochUnit',
      type: "'ms' | 's'",
      description: 'Unit of the number.',
    },
  ],
  attributes: [
    ['value-type', 'epoch'],
    ['epoch-unit', 'ms'],
  ],
  props: (v) => ({ valueType: 'epoch', epochUnit: v.epochUnit }),
  setup(h, v) {
    const unit = v.epochUnit === 's' ? 1000 : 1;
    h.button(
      'Set 1700000000123 ms',
      () => void h.el.setValue(1_700_000_000_123 / unit),
    );
    h.button(
      'Set -86400000 ms (1969-12-31)',
      () => void h.el.setValue(-86_400_000 / unit),
    );
    h.button('Set NaN', () => void h.el.setValue(Number.NaN));
  },
});
