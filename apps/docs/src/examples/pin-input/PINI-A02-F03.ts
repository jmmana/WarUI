import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F03',
    title: 'Select all and replace',
    description: 'Ctrl/Cmd+A selects the whole code; typing replaces it.',
    expectedBehavior: 'Ctrl/Cmd+A selects the whole code; typing replaces it.',
    controls: [check('undoable', 'Undoable', false)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.undoable ? [['undoable', true] as const] : []),
        ['value', '1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['undoable', true]]),
);
