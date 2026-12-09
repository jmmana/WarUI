import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F03',
    title: 'Phone and email verification',
    description: 'Six digits grouped as 3-3 for SMS and email codes.',
    expectedBehavior: 'Six digits grouped as 3-3 for SMS and email codes.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['pattern', 'verify']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['pattern', 'verify']]),
);
