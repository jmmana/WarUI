import {
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  choice,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F04',
    title: 'Chip input field',
    description:
      'war-chip-input turns typed text into chips on Enter, on a separator character or on paste. Whitespace is trimmed and collapsed, empty entries are ignored and long values truncate with a tooltip. The separators attribute lists the characters that end a chip.',
    expectedBehavior:
      'Type "red, green" or press Enter after a word: chips appear. Backspace in the empty input focuses the last chip.',
    controls: [choice('separators', 'Separators', ',', [',', ';', ', ;'])],
    render(target, { separators }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Tags'],
        ['placeholder', 'Type and press Enter'],
        ['value', 'design,research'],
        ['separators', String(separators)],
      ]);
      target.append(el);
      logEvents(target, el, ['war-change']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Tags'],
      ['separators', ',;'],
    ]),
);
