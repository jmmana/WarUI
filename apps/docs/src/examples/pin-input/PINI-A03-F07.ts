import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F07',
    title: 'Expiry countdown',
    description: 'Shows how long the code is still valid.',
    expectedBehavior: 'Shows how long the code is still valid.',
    controls: [check('expires', 'Expires in 30 s', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.expires ? [['expires-in', '30'] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['expires-in', '30']]),
);
