import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F06',
    title: 'Undo and redo',
    description: 'Ctrl/Cmd+Z undoes typed changes; Ctrl/Cmd+Shift+Z redoes.',
    expectedBehavior:
      'Ctrl/Cmd+Z undoes typed changes; Ctrl/Cmd+Shift+Z redoes.',
    controls: [check('undoable', 'Undoable', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ...(values.undoable ? [['undoable', true] as const] : []),
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['undoable', true]]),
);
