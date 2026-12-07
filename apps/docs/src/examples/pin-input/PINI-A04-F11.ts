import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F11',
    title: 'Imperative API',
    description:
      'focus(), clear() and setValue() control the code from script.',
    expectedBehavior:
      'focus(), clear() and setValue() control the code from script.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['value', '12']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
