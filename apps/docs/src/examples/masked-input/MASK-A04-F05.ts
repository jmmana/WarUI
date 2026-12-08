import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F05',
  'Secret and sensitive values',
  'The value is hidden, can be revealed for three seconds, and is kept out of history, autofill and the clipboard.',
  {
    fields: [
      [
        ['preset', 'id'],
        ['secret', true],
        ['reveal-timeout', '3000'],
      ],
    ],
    readout: ([f]) =>
      `type=${f!.inputElement?.type} autocomplete=${f!.inputElement?.getAttribute('autocomplete')} undo=${f!.describeChanges()}`,
    check: {
      type: '123',
      expect: 'type=password autocomplete=off undo=The value changed',
    },
  },
);
