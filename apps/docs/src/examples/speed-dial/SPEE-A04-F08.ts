import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F08',
  'Modifier-key safety (Alt, Meta, Ctrl) on trigger & action clicks',
  'Clicks with Ctrl, Alt, Shift or Meta are left to the browser.',
  {
    setup: ({ d, log, button }) => {
      d.addEventListener('war-click', () => log('click accepted'));
      log('try a plain click and a Ctrl or Meta click on the trigger');
      button('Synthetic Ctrl click', () => {
        d.shadowRoot
          ?.querySelector('[part~="base"]')
          ?.dispatchEvent(
            new MouseEvent('click', {
              ctrlKey: true,
              bubbles: true,
              composed: true,
            }),
          );
        log(`open after Ctrl click: ${d.open}`);
      });
    },
    code: "d.addEventListener('war-click', () => log('click accepted'));\nlog('try a plain click and a Ctrl or Meta click on the trigger');\nbutton('Synthetic Ctrl click', () => { d.shadowRoot?.querySelector('[part~=\"base\"]')?.dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true, composed: true })); log(`open after Ctrl click: ${d.open}`); });",
  },
);
