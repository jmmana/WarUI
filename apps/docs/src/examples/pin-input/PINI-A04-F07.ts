import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F07',
    title: 'Controlled and uncontrolled value',
    description:
      'default-value sets the initial code and the value a form reset restores.',
    expectedBehavior:
      'default-value sets the initial code and the value a form reset restores.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['default-value', '123']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['default-value', '123']]),
);
