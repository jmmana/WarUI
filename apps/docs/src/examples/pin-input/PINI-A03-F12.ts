import {
  check,
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F12',
    title: 'Validation timing',
    description: 'Choose when the error message appears.',
    expectedBehavior: 'Choose when the error message appears.',
    controls: [
      choice('validateOn', 'Validate on', 'complete', [
        'complete',
        'input',
        'blur',
        'submit',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['validate-on', String(values.validateOn)],
        ['error', 'Wrong code'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['validate-on', 'blur'],
      ['error', 'Wrong code'],
    ]),
);
