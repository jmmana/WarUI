import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F08',
    title: 'Skip filled boxes',
    description:
      'Focus jumps to the first empty box so users continue where they stopped.',
    expectedBehavior:
      'Focus jumps to the first empty box so users continue where they stopped.',
    controls: [check('focusFirstEmpty', 'Focus first empty', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['focus-first-empty', values.focusFirstEmpty ? 'true' : 'false'],
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['focus-first-empty', 'true']]),
);
