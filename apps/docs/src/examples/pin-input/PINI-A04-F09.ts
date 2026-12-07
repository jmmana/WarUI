import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F09',
    title: 'Biometric and passkey fallback',
    description: 'Offers another way to sign in next to the code.',
    expectedBehavior: 'Offers another way to sign in next to the code.',
    controls: [check('alternative', 'Show alternative', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.alternative
          ? [['alternative', 'Use a passkey'] as const]
          : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['alternative', 'Use a passkey']]),
);
