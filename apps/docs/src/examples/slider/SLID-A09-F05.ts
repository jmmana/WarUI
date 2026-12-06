import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

const SAMPLES: Record<string, { label: string; dir: 'ltr' | 'rtl' }> = {
  arabicWithLatin: {
    label: 'سماعة Pro Max (2025) - مستوى الصوت',
    dir: 'rtl',
  },
  latinWithArabic: {
    label: 'Pro Max سماعة (2025) Volume',
    dir: 'ltr',
  },
  parenthesesAndNumbers: {
    label: 'نطاق (10-90%) — Studio Mix',
    dir: 'rtl',
  },
};

export default sliderExample(
  {
    featureId: 'SLID-A09-F05',
    title: 'Bidirectional text',
    description:
      'Isolates mixed-direction labels, numbers, and punctuation via <bdi> isolation without altering underlying text, and supports safe grapheme middle truncation.',
    expectedBehavior:
      'Mixed-direction text keeps a stable reading order and truncates safely in the middle when constrained.',
    controls: [
      choice('sample', 'Sample', 'arabicWithLatin', [
        'arabicWithLatin',
        'latinWithArabic',
        'parenthesesAndNumbers',
      ]),
    ],
    render(target, { sample }) {
      const doc = target.ownerDocument;
      const picked = SAMPLES[String(sample)] ?? SAMPLES.arabicWithLatin!;
      const el = slider(doc, '', [
        ['label', picked.label],
        ['dir', picked.dir],
        ['bidi', 'auto'],
        ['isolate', true],
        ['max-label-length', '24'],
        ['min', '0'],
        ['max', '100'],
        ['value', '60'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      void el.updateComplete.then(() => {
        const bdiDir =
          el.shadowRoot?.querySelector('.label bdi')?.getAttribute('dir') ??
          'auto';
        out.textContent = `Isolated dir="${bdiDir}" · Raw label unchanged: "${el.label}"`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'سماعة Pro Max (2025) - مستوى الصوت'],
      ['dir', 'rtl'],
      ['bidi', 'auto'],
      ['isolate', true],
      ['max-label-length', '24'],
      ['show-value', true],
    ]),
);
