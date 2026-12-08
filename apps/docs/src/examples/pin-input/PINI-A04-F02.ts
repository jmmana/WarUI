import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F02',
    title: 'PIN entry with masking',
    description: 'Four masked digits, with an optional reveal toggle.',
    expectedBehavior: 'Four masked digits, with an optional reveal toggle.',
    controls: [check('revealable', 'Reveal toggle', false)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['pattern', 'pin'],
        ...(values.revealable ? [['revealable', true] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['pattern', 'pin'],
      ['revealable', true],
    ]),
);
