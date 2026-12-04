import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F02',
    title: 'Numeric, alphanumeric and custom charset',
    description: 'Limit input to digits, letters or a custom character set.',
    expectedBehavior:
      'Limit input to digits, letters or a custom character set.',
    controls: [
      choice('type', 'Type', 'numeric', ['numeric', 'alphanumeric', 'custom']),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['type', String(values.type)],
        ['charset', 'ABCDEF'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['type', 'custom'],
      ['charset', 'ABCDEF'],
    ]),
);
