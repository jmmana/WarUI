import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F09',
    title: 'Mask or reveal characters',
    description:
      'Mask entered characters and optionally offer a reveal toggle.',
    expectedBehavior:
      'Mask entered characters and optionally offer a reveal toggle.',
    controls: [
      check('mask', 'Mask', true),
      check('revealable', 'Reveal toggle', true),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.mask ? [['mask', '•'] as const] : []),
        ...(values.revealable ? [['revealable', true] as const] : []),
        ['value', '1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['mask', '•'],
      ['revealable', true],
    ]),
);
