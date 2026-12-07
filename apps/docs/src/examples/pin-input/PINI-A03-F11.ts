import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F11',
    title: 'Partial and typo hints',
    description: 'Flags the box that is probably wrong.',
    expectedBehavior: 'Flags the box that is probably wrong.',
    controls: [check('mismatch', 'Flag box 3', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.mismatch ? [['mismatch-index', '2'] as const] : []),
        ['value', '123456'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['mismatch-index', '2']]),
);
