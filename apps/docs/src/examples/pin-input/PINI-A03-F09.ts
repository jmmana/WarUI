import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F09',
    title: 'Success feedback',
    description: 'The boxes pop when the code is verified.',
    expectedBehavior: 'The boxes pop when the code is verified.',
    controls: [check('successAnimation', 'Success animation', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.successAnimation
          ? [['success-animation', true] as const]
          : []),
        ['state', 'success'],
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['success-animation', true]]),
);
