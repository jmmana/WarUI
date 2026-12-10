import { warMegaMenuExample, key } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F09',
  'Pointer and keyboard parity',
  'Every action available with the pointer, such as hover open and flyouts, is also available with the keyboard and touch, with documented equivalents and tests. Nothing needs hover alone.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open with the pointer', async () => {
        s.closeAll();
        (
          s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement
        ).click();
        await s.updateComplete;
        log('pointer: ' + s.value + ' / ' + s.getEventLog().at(-1)?.type);
      });
      button('Open with the keyboard', async () => {
        s.closeAll();
        await key(s, '[data-id=products]', 'ArrowDown');
        log('keyboard: ' + s.value + ' / ' + s.getEventLog().at(-1)?.type);
      });
      button('Close both ways', async () => {
        s.open('products');
        await key(s, '[data-id=products]', 'Escape');
        log('Escape: ' + (s.value || 'closed'));
      });
    },
    code: "button('Open with the pointer', async () => { s.closeAll(); (s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement).click(); await s.updateComplete; log('pointer: ' + s.value + ' / ' + s.getEventLog().at(-1)?.type); });\nbutton('Open with the keyboard', async () => { s.closeAll(); await key(s, '[data-id=products]', 'ArrowDown'); log('keyboard: ' + s.value + ' / ' + s.getEventLog().at(-1)?.type); });\nbutton('Close both ways', async () => { s.open('products'); await key(s, '[data-id=products]', 'Escape'); log('Escape: ' + (s.value || 'closed')); });",
  },
);
