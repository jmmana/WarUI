import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F08',
    title: 'Async verification',
    description: 'Set the verify property to check the code asynchronously.',
    expectedBehavior:
      'Set the verify property to check the code asynchronously.',
    controls: [check('note', 'Type 123456', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [['value', '12345']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
