import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F06',
    title: 'Autofill from SMS and email',
    description:
      'The boxes advertise one-time-code autofill to phones and password managers.',
    expectedBehavior:
      'The boxes advertise one-time-code autofill to phones and password managers.',
    controls: [
      choice('autocomplete', 'Autocomplete', 'one-time-code', [
        'one-time-code',
        'off',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['autocomplete', String(values.autocomplete)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['autocomplete', 'one-time-code']]),
);
