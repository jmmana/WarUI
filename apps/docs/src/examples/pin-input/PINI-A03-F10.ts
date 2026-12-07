import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F10',
    title: 'Error and helper messages',
    description: 'Shows a hint and an error message under the code.',
    expectedBehavior: 'Shows a hint and an error message under the code.',
    controls: [check('error', 'Show error', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['hint', 'Check your messages'],
        ...(values.error
          ? [
              ['error', 'The code has expired'] as const,
              ['state', 'error'] as const,
            ]
          : []),
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['hint', 'Check your messages'],
      ['error', 'The code has expired'],
    ]),
);
