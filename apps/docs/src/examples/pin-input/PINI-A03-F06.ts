import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F06',
    title: 'Resend code with countdown',
    description: 'The resend button enables after a countdown.',
    expectedBehavior: 'The resend button enables after a countdown.',
    controls: [check('resend', 'Resend after 10 s', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.resend ? [['resend-in', '10'] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['resend-in', '30']]),
);
