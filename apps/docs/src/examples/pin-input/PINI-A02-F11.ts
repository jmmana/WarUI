import {
  check,
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F11',
    title: 'Mobile keyboard type',
    description: 'Requests the matching on-screen keyboard.',
    expectedBehavior: 'Requests the matching on-screen keyboard.',
    controls: [
      choice('inputMode', 'Keyboard', 'numeric', [
        'auto',
        'numeric',
        'text',
        'tel',
        'decimal',
        'none',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['inputmode', String(values.inputMode)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['inputmode', 'numeric']]),
);
