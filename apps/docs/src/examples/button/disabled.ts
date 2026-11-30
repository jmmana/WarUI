import {
  button,
  buttonExample,
  buttonSource,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'disabled',
    title: 'Disabled and soft-disabled buttons',
    description:
      'Compare a disabled action with a discoverable action that cannot be activated.',
    expectedBehavior:
      'Tab skips the disabled button and reaches the soft-disabled one. Neither action can be activated.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      target.append(
        button(doc, 'Disabled action', [['disabled', true]]),
        button(doc, 'Soft-disabled action', [['soft-disabled', true]]),
      );
    },
  },
  (frame) =>
    [
      buttonSource(frame, 'Disabled action', [['disabled', true]]),
      buttonSource(frame, 'Soft-disabled action', [['soft-disabled', true]]),
    ].join('\n'),
);
