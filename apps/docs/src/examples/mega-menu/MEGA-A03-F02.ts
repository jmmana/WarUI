import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F02',
  'Navigation inside panels',
  'Moves through panel links with arrow keys in a logical grid order, with Tab also working, and keeps focus visible, with Home and End jumping within a group. Escape returns to the bar.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open with ArrowDown', async () => {
        await key(s, '[data-id=products]', 'ArrowDown');
        log('focus: ' + focused(s));
      });
      button('ArrowDown', async () => {
        s.open('products');
        await s.updateComplete;
        await key(s, '.panel .link', 'ArrowDown');
        log('focus: ' + focused(s));
      });
      button('ArrowRight (next column)', async () => {
        s.open('products');
        await s.updateComplete;
        await key(s, '.panel .link', 'ArrowRight');
        log('focus: ' + focused(s));
      });
      button('End', async () => {
        s.open('products');
        await s.updateComplete;
        await key(s, '.panel .link', 'End');
        log('focus: ' + focused(s));
      });
    },
    code: "button('Open with ArrowDown', async () => { await key(s, '[data-id=products]', 'ArrowDown'); log('focus: ' + focused(s)); });\nbutton('ArrowDown', async () => { s.open('products'); await s.updateComplete; await key(s, '.panel .link', 'ArrowDown'); log('focus: ' + focused(s)); });\nbutton('ArrowRight (next column)', async () => { s.open('products'); await s.updateComplete; await key(s, '.panel .link', 'ArrowRight'); log('focus: ' + focused(s)); });\nbutton('End', async () => { s.open('products'); await s.updateComplete; await key(s, '.panel .link', 'End'); log('focus: ' + focused(s)); });",
  },
);
