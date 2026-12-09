import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F01',
    title: 'Two-factor authentication code',
    description: 'A six digit one-time code with autofill.',
    expectedBehavior: 'A six digit one-time code with autofill.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['pattern', 'otp']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['pattern', 'otp']]),
);
