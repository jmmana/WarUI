import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F12',
    title: 'Disabled boxes and read-only',
    description: 'Disable the whole code, single boxes or make it read-only.',
    expectedBehavior:
      'Disable the whole code, single boxes or make it read-only.',
    controls: [
      check('disabled', 'Disabled', false),
      check('readonly', 'Read-only', false),
      check('box', 'Disable box 2', true),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.disabled ? [['disabled', true] as const] : []),
        ...(values.readonly ? [['readonly', true] as const] : []),
        ...(values.box ? [['disabled-boxes', '2'] as const] : []),
        ['value', '123'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['disabled-boxes', '2']]),
);
