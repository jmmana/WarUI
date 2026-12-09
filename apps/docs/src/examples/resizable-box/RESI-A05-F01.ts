import {
  warResizableBoxExample,
  press,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F01',
  'Keyboard arrow-key resizing on resize handles',
  'Allows focusing a resize handle and adjusting container width or height using `ArrowLeft`, `ArrowRight`, `ArrowUp`, and `ArrowDown` keys (plus `Shift` for larger step increments, `Home` for minimum bo',
  {
    attributes: [['show-keymap', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('ArrowRight on e', async () => {
        await press(s, 'e', 'ArrowRight');
        log('width ' + size(s));
      });
      button('Shift+ArrowDown on s', async () => {
        await press(s, 's', 'ArrowDown', true);
        log(size(s));
      });
      button('Home on e (minimum)', async () => {
        await press(s, 'e', 'Home');
        log(size(s));
      });
      button('End on e (maximum)', async () => {
        s.maxWidth = 500;
        await press(s, 'e', 'End');
        log(size(s));
      });
    },
    code: "button('ArrowRight on e', async () => { await press(s, 'e', 'ArrowRight'); log('width ' + size(s)); });\nbutton('Shift+ArrowDown on s', async () => { await press(s, 's', 'ArrowDown', true); log(size(s)); });\nbutton('Home on e (minimum)', async () => { await press(s, 'e', 'Home'); log(size(s)); });\nbutton('End on e (maximum)', async () => { s.maxWidth = 500; await press(s, 'e', 'End'); log(size(s)); });",
  },
);
