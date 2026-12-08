import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F12',
  'Vertical and complex scripts',
  'Vertical Japanese and tall Thai text are not clipped.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      button('Vertical', () => {
        pop.writingMode = 'vertical';
        pop.lang = 'ja';
        pop.content = '縦書きの説明文です。';
        void pop.show();
      });
      button('Thai', () => {
        pop.writingMode = 'horizontal';
        pop.lang = 'th';
        pop.style.setProperty('--war-popover-line-height', '1.9');
        pop.content = 'ผู้ใช้ที่นี่';
        void pop.show();
      });
    },
    code: "button('Vertical', () => { pop.writingMode = 'vertical'; pop.lang = 'ja'; pop.content = '縦書きの説明文です。'; void pop.show(); });\nbutton('Thai', () => { pop.writingMode = 'horizontal'; pop.lang = 'th'; pop.style.setProperty('--war-popover-line-height', '1.9'); pop.content = 'ผู้ใช้ที่นี่'; void pop.show(); });",
  },
);
