import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F01',
    title: 'Arrow key navigation',
    description: 'Arrows, Home and End move between boxes; wrap loops around.',
    expectedBehavior:
      'Arrows, Home and End move between boxes; wrap loops around.',
    controls: [check('wrap', 'Wrap', false)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.wrap ? [['wrap', true] as const] : []),
        ['value', '123'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['wrap', true]]),
);
