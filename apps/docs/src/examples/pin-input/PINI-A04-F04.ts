import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F04',
    title: 'Gift card and licence key',
    description: 'Sixteen upper-case characters grouped as 4-4-4-4.',
    expectedBehavior: 'Sixteen upper-case characters grouped as 4-4-4-4.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['pattern', 'key'],
        ['value', 'abcd1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['pattern', 'key']]),
);
