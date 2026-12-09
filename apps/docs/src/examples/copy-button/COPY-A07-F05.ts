import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

const SAMPLES = {
  arabicWithLatin: 'مشروع WarUI (2026) — الإصدار 2',
  latinWithArabic: 'Order #402 — الرياض (Priority)',
  parentheses: 'SKU (A-104) — رقم الطلب',
} as const;

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F05',
    title: 'Bidirectional text',
    description:
      'Isolates mixed-direction labels and previews with unicode-bidi isolation and per-label direction detection while supporting grapheme-safe middle truncation without altering the copied text.',
    expectedBehavior:
      'Switch between mixed-direction samples and bidi modes, then click Copy to verify the full raw string is preserved.',
    controls: [
      choice('sample', 'Sample', 'arabicWithLatin', [
        'arabicWithLatin',
        'latinWithArabic',
        'parentheses',
      ]),
      choice('bidi', 'Bidi mode', 'isolate', ['isolate', 'plaintext', 'none']),
    ],
    render(target, { sample, bidi }) {
      const text =
        SAMPLES[String(sample) as keyof typeof SAMPLES] ??
        SAMPLES.arabicWithLatin;
      copyButton(target, '', [
        ['label', text],
        ['value', text],
        ['bidi', String(bidi)],
        ['truncate-middle', '18'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['label', 'مشروع WarUI (2026) — الإصدار 2'],
      ['value', 'مشروع WarUI (2026) — الإصدار 2'],
      ['bidi', 'isolate'],
      ['truncate-middle', '18'],
    ]),
);
