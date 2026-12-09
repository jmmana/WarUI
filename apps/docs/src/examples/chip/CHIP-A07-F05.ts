import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F05',
    title: 'Bidirectional text',
    description:
      'The bidi attribute defaults to isolate, wrapping mixed RTL/LTR labels and numbers with unicode-bidi isolation so punctuation never jumps out of order.',
    expectedBehavior:
      'Compare mixed Arabic/Latin labels across isolate, plaintext and none bidi modes.',
    controls: [
      choice('bidi', 'Bidi mode', 'isolate', ['isolate', 'plaintext', 'none']),
    ],
    render(target, { bidi }) {
      const doc = target.ownerDocument;
      const a = chip(doc, '', [
        ['label', 'مشروع WarUI (2026)'],
        ['bidi', String(bidi)],
        ['dir', 'rtl'],
      ]);
      const b = chip(doc, '', [
        ['label', 'Order #402 — الرياض'],
        ['bidi', String(bidi)],
        ['dir', 'ltr'],
      ]);
      target.append(row(doc, a, b));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'مشروع WarUI (2026)'],
      ['bidi', 'isolate'],
      ['dir', 'rtl'],
    ]),
);
