import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F01',
  'Hover and click triggers',
  'Opens panels on hover, click or both, with the choice per menu, and closes when the pointer or focus leaves, with the first click on touch opening the panel. Links inside work normally.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const t of ['click', 'hover', 'both'] as const)
        button(`trigger ${t}`, () => {
          s.closeAll();
          s.trigger = t;
          log('trigger ' + t);
        });
      button('Hover Products', async () => {
        await s.updateComplete;
        s.shadowRoot!.querySelector('[data-id=products]')!.dispatchEvent(
          new PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
        await wait(s.openDelay + 80);
        log('open: ' + (s.value || 'none'));
      });
      button('Click Products', async () => {
        (
          s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement
        ).click();
        await s.updateComplete;
        log('open: ' + (s.value || 'none'));
      });
    },
    code: "for (const t of ['click', 'hover', 'both'] as const) button(`trigger ${t}`, () => { s.closeAll(); s.trigger = t; log('trigger ' + t); });\nbutton('Hover Products', async () => { await s.updateComplete; s.shadowRoot!.querySelector('[data-id=products]')!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); await wait(s.openDelay + 80); log('open: ' + (s.value || 'none')); });\nbutton('Click Products', async () => { (s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement).click(); await s.updateComplete; log('open: ' + (s.value || 'none')); });",
  },
);
