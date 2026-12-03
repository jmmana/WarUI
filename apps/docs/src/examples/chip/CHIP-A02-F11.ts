import {
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F11',
    title: 'Reorder chips',
    description:
      'With reorderable, chips can be dragged to a new position, or moved from the keyboard with Alt+ArrowLeft and Alt+ArrowRight on a focused chip (the direction follows the text direction). Each move raises war-reorder and is announced ("Beta moved to position 1 of 3"). Native touch dragging is not supported by native drag and drop; use the keyboard alternative on devices with a keyboard.',
    expectedBehavior:
      'Drag "Gamma" in front of "Alpha", or focus it and press Alt+ArrowLeft twice; the log shows from and to.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Priorities'],
        ['reorderable', true],
        ['value', 'Alpha,Beta,Gamma'],
      ]);
      target.append(el);
      logEvents(target, el, ['war-reorder']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Priorities'],
      ['reorderable', true],
    ]),
);
