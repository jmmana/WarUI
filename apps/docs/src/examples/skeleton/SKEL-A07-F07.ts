import {
  check,
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

const SAMPLES: Record<string, string> = {
  ja: '吾輩は猫である。名前はまだ無い。どこで生れたかとんと見当がつかぬ。何でも薄暗いじめじめした所でニャーニャー泣いていた事だけは記憶している。',
  hi: 'भारत एक विशाल देश है जहाँ अनेक भाषाएँ और संस्कृतियाँ एक साथ फलती-फूलती हैं। हर क्षेत्र की अपनी अलग पहचान है।',
  en: 'Skeleton lines keep the same rhythm as the real paragraph, so nothing jumps when the content arrives.',
};

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F07',
    title: 'CJK and tall-script line rhythm',
    description:
      'Four skeleton lines use a line pitch that fits CJK, Indic and accented text.',
    expectedBehavior:
      'Skeleton text lines match the loaded text line rhythm with no layout jump.',
    controls: [
      check('loading', 'Loading', true),
      choice('script', 'Sample script', 'ja', ['ja', 'hi', 'en']),
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const text = doc.createElement('p');
      text.style.margin = '0';
      text.lang = String(values.script);
      text.textContent = SAMPLES[String(values.script)] ?? '';
      const el = skeleton(
        doc,
        [
          ['lines', '4'],
          ['density', String(values.density)],
        ],
        text,
      );
      el.loading = values.loading === true;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['lines', '4'],
      ['density', 'comfortable'],
      ['loading', true],
    ]),
);
