import {
  chip,
  chipExample,
  chipSource,
  choice,
  logEvents,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A02-F02',
    title: 'Keyboard removal',
    description:
      'A focused removable chip is removed with the keys listed in remove-keys (default Backspace and Delete). Keys pressed while an IME composes are ignored. Focus moves to the next chip, else the previous one, so keyboard users never lose their place.',
    expectedBehavior:
      'Tab to a chip, then press the removal key: the chip leaves and focus lands on its neighbour. With Delete only, Backspace does nothing.',
    controls: [
      choice('removeKeys', 'Remove keys', 'Backspace,Delete', [
        'Backspace,Delete',
        'Delete',
        'Backspace',
      ]),
    ],
    render(target, { removeKeys }) {
      const doc = target.ownerDocument;
      const chips = ['Red', 'Green', 'Blue'].map((label) =>
        chip(doc, '', [
          ['label', label],
          ['removable', true],
          ['remove-keys', String(removeKeys)],
        ]),
      );
      const box = row(doc, ...chips);
      target.append(box);
      logEvents(target, box, ['war-remove', 'war-removed']);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Red'],
      ['removable', true],
      ['remove-keys', 'Delete'],
    ]),
);
