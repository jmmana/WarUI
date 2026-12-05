import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'The writing-mode attribute supports horizontal-tb, vertical-rl and vertical-lr layouts alongside --war-chip-line-height so CJK, Devanagari, Thai and Arabic scripts render without clipping.',
    expectedBehavior:
      'Switch writing-mode to compare horizontal and vertical script rendering.',
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const jp = chip(doc, '', [
        ['label', '縦書きチップ'],
        ['writing-mode', String(mode)],
      ]);
      const hi = chip(doc, '', [
        ['label', 'अंतर्राष्ट्रीयकरण'],
        ['writing-mode', 'horizontal-tb'],
      ]);
      hi.style.setProperty('--war-chip-line-height', '1.6');
      target.append(row(doc, jp, hi));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', '縦書きチップ'],
      ['writing-mode', 'vertical-rl'],
    ]),
);
