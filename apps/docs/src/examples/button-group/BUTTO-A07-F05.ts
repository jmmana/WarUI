import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const samples: Readonly<Record<string, readonly ButtonSpec[]>> = {
  'mixed-rtl': [
    ['مشروع WarUI (2026)', [['value', 'p1']]],
    ['نسخة Beta-4!', [['value', 'p2']]],
  ],
  'mixed-ltr': [
    ['Order #402 — الرياض', [['value', 'o1']]],
    ['Invoice (12) — القاهرة', [['value', 'o2']]],
  ],
  numbers: [
    ['+966 50 123 (VIP)', [['value', 'n1']]],
    ['SKU-2026 / ٢٤', [['value', 'n2']]],
  ],
};

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F05',
    title: 'Bidirectional text',
    description:
      'Bidirectional isolation defaults to isolate, wrapping mixed RTL/LTR labels, numbers and punctuation with unicode-bidi isolation without altering the underlying text.',
    expectedBehavior:
      'Switch between mixed-direction samples and bidi modes to see punctuation and numbers stay in logical order.',
    controls: [
      choice('sample', 'Sample', 'mixed-rtl', [
        'mixed-rtl',
        'mixed-ltr',
        'numbers',
      ]),
      choice('bidi', 'Bidi mode', 'isolate', ['isolate', 'plaintext', 'none']),
    ],
    render(target, { sample, bidi }) {
      const doc = target.ownerDocument;
      const list = samples[String(sample)] ?? samples['mixed-rtl']!;
      const group = richGroup(doc, list, [
        ['label', sample === 'mixed-rtl' ? 'المشاريع (WarUI)' : 'Mixed labels'],
        ['bidi', String(bidi)],
        ['dir', sample === 'mixed-rtl' ? 'rtl' : 'ltr'],
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, samples['mixed-rtl']!, [
      ['label', 'المشاريع (WarUI)'],
      ['bidi', 'isolate'],
      ['dir', 'rtl'],
    ]),
);
