import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F05',
    title: 'Remaining attempts and lockout',
    description: 'After the maximum failed attempts the code locks.',
    expectedBehavior: 'After the maximum failed attempts the code locks.',
    controls: [check('attempts', 'Limit to 3 attempts', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.attempts ? [['attempts', '3'] as const] : []),
        ['state', 'error'],
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['attempts', '3']]),
);
