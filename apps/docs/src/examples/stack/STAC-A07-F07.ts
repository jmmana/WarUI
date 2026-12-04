import {
  apply,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

const SAMPLES: Record<string, string[]> = {
  ja: ['日本語の長い項目はここに入ります', '設定と通知', '保存して続行'],
  ko: ['한국어로 된 긴 항목입니다', '설정 및 알림', '저장 후 계속'],
  hi: ['हिन्दी में एक लंबा आइटम यहाँ है', 'सेटिंग्स और सूचनाएँ', 'सहेजें और जारी रखें'],
  en: ['A long English item goes here', 'Settings and notifications', 'Save and continue'],
};

export default stackExample(
  {
    featureId: 'STAC-A07-F07',
    title: 'CJK and tall-script spacing safety',
    description:
      'Items keep a line-height of at least 1.4 and block padding around dividers, so tall glyphs never touch a divider.',
    expectedBehavior:
      'Japanese, Korean and Hindi text sits with breathing room above and below each divider in light and dark themes.',
    controls: [
      choice('sample', 'Language sample', 'ja', ['ja', 'ko', 'hi', 'en']),
      check('divider', 'Divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const labels = SAMPLES[String(values.sample ?? 'ja')] ?? SAMPLES.en!;
      const element = stack(doc, [['gap', 'xs']], 3, labels);
      apply(element, values, ['divider']);
      target.append(box(doc, 'inline-size:18rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'xs'], ['divider', true]]),
);
