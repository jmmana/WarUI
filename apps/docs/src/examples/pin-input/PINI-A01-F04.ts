import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F04',
    title: 'Backspace moves back',
    description:
      'Backspace deletes and moves to the previous box, or deletes in place.',
    expectedBehavior:
      'Backspace deletes and moves to the previous box, or deletes in place.',
    controls: [choice('backspace', 'Backspace', 'back', ['back', 'stay'])],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['backspace', String(values.backspace)],
        ['value', '1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['backspace', 'stay']]),
);
