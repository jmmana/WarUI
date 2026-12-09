import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F12',
    title: 'Analytics-free hooks',
    description:
      'war-interaction reports focus, blur, paste, clear, reject and complete without any content.',
    expectedBehavior:
      'war-interaction reports focus, blur, paste, clear, reject and complete without any content.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['value', '12']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
