import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F06',
  title:
    'Multi-script CJK & Arabic typography & diacritic clearance inside headers & bodies',
  expected:
    'Arabic, Hebrew and CJK text get taller line boxes with no clipped marks.',
  props: { snapPoints: 'half:60%' },
  controls: [
    {
      type: 'select',
      name: 'locale',
      label: 'Script',
      default: 'ar',
      options: ['en', 'ar', 'he', 'ja', 'zh', 'ko'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
  body: (k) => [
    k.p('اَلْعَرَبِيَّةُ مَعَ التَّشْكِيلِ'),
    k.p('שָׁלוֹם עוֹלָם'),
    k.p(
      '日本語の長い見出しと本文のサンプル。中文排版示例。한국어 예시 문장입니다.',
    ),
  ],
});
