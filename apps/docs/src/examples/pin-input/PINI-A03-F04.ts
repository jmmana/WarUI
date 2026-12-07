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
    featureId: 'PINI-A03-F04',
    title: 'Error shake and clear',
    description: 'An error can shake the boxes, clear the code, or both.',
    expectedBehavior: 'An error can shake the boxes, clear the code, or both.',
    controls: [
      choice('errorBehavior', 'On error', 'shake-clear', [
        'none',
        'shake',
        'clear',
        'shake-clear',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['error-behavior', String(values.errorBehavior)],
        ['state', 'error'],
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['error-behavior', 'shake-clear']]),
);
