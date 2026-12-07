import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F06',
    title: 'Form submission and name',
    description:
      'The code is submitted under its name and takes part in required validation.',
    expectedBehavior:
      'The code is submitted under its name and takes part in required validation.',
    controls: [check('required', 'Required', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['name', 'code'],
        ...(values.required ? [['required', true] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['name', 'code'],
      ['required', true],
    ]),
);
