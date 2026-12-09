import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F12',
  'Vertical and complex scripts',
  'writing-mode="vertical-rl" and complex scripts keep the panes usable.',
  {
    setup: ({ s, button }) => {
      s.lastElementChild!.textContent =
        '縦書きの文章です。ここは右のパネルです。';
      button('Vertical writing', () => {
        s.writingMode = 'vertical-rl';
      });
      button('Thai', () => {
        s.writingMode = 'horizontal-tb';
        s.lineHeight = 1.9;
        s.lastElementChild!.textContent = 'ที่นี่คือแผงด้านขวา';
      });
    },
    code: "s.lastElementChild!.textContent = '縦書きの文章です。ここは右のパネルです。';\nbutton('Vertical writing', () => { s.writingMode = 'vertical-rl'; });\nbutton('Thai', () => { s.writingMode = 'horizontal-tb'; s.lineHeight = 1.9; s.lastElementChild!.textContent = 'ที่นี่คือแผงด้านขวา'; });",
  },
);
