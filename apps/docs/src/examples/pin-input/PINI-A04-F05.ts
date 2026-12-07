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
    featureId: 'PINI-A04-F05',
    title: 'Device pairing code',
    description: 'Six upper-case characters in large boxes.',
    expectedBehavior: 'Six upper-case characters in large boxes.',
    controls: [choice('size', 'Size', 'lg', ['sm', 'md', 'lg'])],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['pattern', 'pairing'],
        ['size', String(values.size)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['pattern', 'pairing'],
      ['size', 'lg'],
    ]),
);
