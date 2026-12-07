import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A03-F02',
    title: 'Auto-submit on complete',
    description: 'Submits the parent form as soon as the code is complete.',
    expectedBehavior:
      'Submits the parent form as soon as the code is complete.',
    controls: [check('autoSubmit', 'Auto-submit', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.autoSubmit ? [['auto-submit', true] as const] : []),
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['auto-submit', true]]),
);
