import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F04',
  'Focus return and restoration',
  'Returns focus to the item that opened the panel when it closes and restores the position when reopening, without trapping focus. Focus never lands on hidden content.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open, move in, press Escape', async () => {
        await key(s, '[data-id=products]', 'ArrowDown');
        log('in the panel: ' + focused(s));
        await key(s, '.panel .link', 'Escape');
        log('after Escape: ' + focused(s) + ', open=' + (s.value || 'none'));
      });
      button('focusReturn off', () => {
        s.focusReturn = false;
      });
    },
    code: "button('Open, move in, press Escape', async () => { await key(s, '[data-id=products]', 'ArrowDown'); log('in the panel: ' + focused(s)); await key(s, '.panel .link', 'Escape'); log('after Escape: ' + focused(s) + ', open=' + (s.value || 'none')); });\nbutton('focusReturn off', () => { s.focusReturn = false; });",
  },
);
