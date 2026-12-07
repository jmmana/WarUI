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
    featureId: 'PINI-A03-F03',
    title: 'Verification states',
    description: 'The boxes reflect idle, verifying, success and error.',
    expectedBehavior: 'The boxes reflect idle, verifying, success and error.',
    controls: [
      choice('state', 'State', 'idle', [
        'idle',
        'verifying',
        'success',
        'error',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['state', String(values.state)],
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['state', 'error']]),
);
