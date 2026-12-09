import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F09',
  'Preview on focus and keyboard open',
  'Opens panels with Enter, Space or the down arrow and optionally on focus, closing on Escape and keeping the page usable, so keyboard users get the same access as pointer users.',
  {
    attributes: [['open-on-focus', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Focus Products', async () => {
        s.closeAll();
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement
        ).focus();
        await s.updateComplete;
        log('open on focus: ' + (s.value || 'none'));
      });
      button('openOnFocus off', () => {
        s.openOnFocus = false;
        s.closeAll();
      });
      button('Open with ArrowDown', async () => {
        await key(s, '[data-id=products]', 'ArrowDown');
        log('open: ' + s.value + ', focus: ' + focused(s));
      });
    },
    code: "button('Focus Products', async () => { s.closeAll(); await s.updateComplete; (s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement).focus(); await s.updateComplete; log('open on focus: ' + (s.value || 'none')); });\nbutton('openOnFocus off', () => { s.openOnFocus = false; s.closeAll(); });\nbutton('Open with ArrowDown', async () => { await key(s, '[data-id=products]', 'ArrowDown'); log('open: ' + s.value + ', focus: ' + focused(s)); });",
  },
);
