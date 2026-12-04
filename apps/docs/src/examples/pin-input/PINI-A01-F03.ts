import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F03',
    title: 'Auto-advance to next box',
    description:
      'Focus moves forward after each character when auto-advance is on.',
    expectedBehavior:
      'Focus moves forward after each character when auto-advance is on.',
    controls: [check('autoAdvance', 'Auto-advance', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['auto-advance', values.autoAdvance ? 'true' : 'false'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['auto-advance', 'false']]),
);
