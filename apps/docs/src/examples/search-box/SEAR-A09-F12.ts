import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F12',
  'Vertical and complex scripts',
  'Labels can run vertically and tall scripts are not clipped.',
  {
    attributes: [
      ['label', '検索する'],
      ['writing-mode', 'vertical-rl'],
      ['suggestions', '東京都|地域; ภาษาไทย|ภาษา; हिन्दी|भाषा'],
    ],
    css: 'war-search-box { --war-search-box-line-height: 2; }',
    actions: [
      [
        'vertical-rl',
        (box) => {
          box.writingMode = 'vertical-rl';
        },
      ],
      [
        'horizontal',
        (box) => {
          box.writingMode = '';
        },
      ],
    ],
    readout: (box) => `writing mode: ${box.writingMode || 'horizontal'}`,
  },
);
