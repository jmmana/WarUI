import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F07',
    title: 'Focus on mount and refocus',
    description: 'Focuses the first empty box when first rendered.',
    expectedBehavior: 'Focuses the first empty box when first rendered.',
    controls: [check('autofocus', 'Autofocus', false)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.autofocus ? [['autofocus', true] as const] : []),
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['autofocus', true]]),
);
