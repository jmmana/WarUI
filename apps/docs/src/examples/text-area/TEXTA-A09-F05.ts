import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

const SAMPLES: Readonly<Record<string, { label: string; hint: string }>> = {
  arabicLatin: {
    label: 'مرحبا WarUI (2026)!',
    hint: 'SKU #1234 — وصف المنتج (RTL/LTR)',
  },
  hebrewNumbers: {
    label: 'שלום WarUI (42)',
    hint: 'קוד 9001 — תיאור קצר!',
  },
  englishArabic: {
    label: 'Product: ساعة ذكية (2026)',
    hint: 'Review note with embedded العربية text.',
  },
};

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F05',
    title: 'Bidirectional text',
    description:
      'Isolates mixed-direction labels, numbers, and edge punctuation via `bidi` and `isolate` so runs do not jump or reorder, while keeping source strings unaltered.',
    expectedBehavior:
      'Mixed-direction samples preserve logical reading order without scrambling parentheses or trailing numbers.',
    controls: [
      choice('sample', 'Sample', 'arabicLatin', [
        'arabicLatin',
        'hebrewNumbers',
        'englishArabic',
      ]),
    ],
    render(target, { sample }) {
      const doc = target.ownerDocument;
      const item = SAMPLES[String(sample)] ?? SAMPLES.arabicLatin!;
      const el = textArea(doc, '', [
        ['label', item.label],
        ['hint', item.hint],
        ['bidi', 'isolate'],
        ['value', `${item.label}\n${item.hint}`],
      ]);
      const status = readout(
        doc,
        `bidi="isolate" · unaltered label: ${item.label}`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'مرحبا WarUI (2026)!'],
      ['bidi', 'isolate'],
    ]),
);
