import {
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const SAMPLES: Readonly<
  Record<string, { locale: string; dir: 'ltr' | 'rtl'; label: string }>
> = {
  English: {
    locale: 'en',
    dir: 'ltr',
    label: 'Loading workspace metrics…',
  },
  Japanese: {
    locale: 'ja',
    dir: 'ltr',
    label: 'ワークスペースのデータを読み込み中…',
  },
  'Vocalized Arabic': {
    locale: 'ar',
    dir: 'rtl',
    label: 'جَارٍ تَحْمِيلُ الْبَيَانَاتِ…',
  },
  Korean: {
    locale: 'ko',
    dir: 'ltr',
    label: '작업 공간 데이터를 불러오는 중…',
  },
};

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F07',
    title: 'Multi-script CJK and Arabic label typography',
    description:
      'Applies script-aware vertical line-height (`1.55` for Arabic, Hebrew, Japanese, Chinese, and Korean vs. `1.35` for Latin) so tall Arabic diacritics and dense CJK characters never clip vertically.',
    expectedBehavior:
      'Tall Arabic diacritics and CJK characters render cleanly with zero vertical clipping across sizes and label placements.',
    controls: [
      choice('script', 'Script sample', 'Vocalized Arabic', [
        'English',
        'Japanese',
        'Vocalized Arabic',
        'Korean',
      ]),
      choice('size', 'Size', 'sm', ['xs', 'sm', 'md', 'lg']),
    ],
    render(target, { script, size }) {
      const doc = target.ownerDocument;
      const sample = SAMPLES[String(script)] ?? SAMPLES['Vocalized Arabic']!;
      const el = spinner(doc, [
        ['size', String(size)],
        ['locale', sample.locale],
        ['dir', sample.dir],
        ['label-placement', 'end'],
        ['label', sample.label],
      ]);
      target.append(card(doc, el));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'sm'],
      ['locale', 'ar'],
      ['dir', 'rtl'],
      ['label-placement', 'end'],
      ['label', 'جَارٍ تَحْمِيلُ الْبَيَانَاتِ…'],
    ]),
);
