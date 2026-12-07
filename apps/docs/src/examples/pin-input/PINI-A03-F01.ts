import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F01',
    title: 'Completion event',
    description: 'war-complete fires once when every box is filled.',
    expectedBehavior: 'war-complete fires once when every box is filled.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['value', '12345']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
