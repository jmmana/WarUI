import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F04',
    title: 'Delete and clear',
    description:
      'Delete clears one box; Ctrl/Cmd+Backspace clears the whole code.',
    expectedBehavior:
      'Delete clears one box; Ctrl/Cmd+Backspace clears the whole code.',
    controls: [check('filled', 'Prefilled', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.filled ? [['value', '1234'] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
