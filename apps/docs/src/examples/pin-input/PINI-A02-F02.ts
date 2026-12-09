import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F02',
    title: 'Click to select a box',
    description: 'Clicking a box focuses it and selects its character.',
    expectedBehavior: 'Clicking a box focuses it and selects its character.',
    controls: [check('focusFirstEmpty', 'Focus first empty only', false)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['focus-first-empty', values.focusFirstEmpty ? 'true' : 'false'],
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['focus-first-empty', 'false']]),
);
