import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F01',
  'Arrow key navigation in the bar',
  'Moves between top-level items with left and right arrows, Home and End, and opens panels with down, with wrap options and a single tab stop for the bar. Disabled items are skipped.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('ArrowRight', async () => {
        await key(s, '.item', 'ArrowRight');
        log('focus: ' + focused(s));
      });
      button('ArrowLeft', async () => {
        await key(s, '[data-id=products]', 'ArrowLeft');
        log('focus: ' + focused(s));
      });
      button('End', async () => {
        await key(s, '.item', 'End');
        log('focus: ' + focused(s));
      });
      button('Home', async () => {
        await key(s, '.item', 'Home');
        log('focus: ' + focused(s));
      });
    },
    code: "button('ArrowRight', async () => { await key(s, '.item', 'ArrowRight'); log('focus: ' + focused(s)); });\nbutton('ArrowLeft', async () => { await key(s, '[data-id=products]', 'ArrowLeft'); log('focus: ' + focused(s)); });\nbutton('End', async () => { await key(s, '.item', 'End'); log('focus: ' + focused(s)); });\nbutton('Home', async () => { await key(s, '.item', 'Home'); log('focus: ' + focused(s)); });",
  },
);
