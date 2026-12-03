import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F12',
    title: 'Rich content in chip',
    description:
      'Default and secondary slots allow two lines, secondary text and badges. The chip height adjusts to the content.',
    expectedBehavior:
      'Choosing a slot shows a badge in the default slot or a second line in the secondary slot; empty keeps the plain chip.',
    controls: [
      choice('slot', 'Slot', 'secondary', ['empty', 'badge', 'secondary']),
    ],
    render(target, { slot }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [['label', 'Ada Lovelace']]);
      if (slot === 'badge') el.append(slotted(doc, '', ' · Pro'));
      if (slot === 'secondary')
        el.append(slotted(doc, 'secondary', 'Administrator'));
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '<span slot="secondary">Administrator</span>', [
      ['label', 'Ada Lovelace'],
    ]),
);
