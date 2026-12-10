import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F06',
  'Hybrid tablets and mixed input',
  "Detects the user's input type per interaction, so a touch laptop opens by tap and a mouse opens by hover, without a fixed device assumption. The mode can be overridden.",
  {
    attributes: [['trigger', 'hover']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const type of ['mouse', 'touch', 'pen'])
        button(`Hover with ${type}`, async () => {
          s.closeAll();
          s.shadowRoot!.querySelector('[data-id=products]')!.dispatchEvent(
            new PointerEvent('pointerenter', { pointerType: type }),
          );
          await wait(s.openDelay + 80);
          log(
            `${type}: ${s.value ? 'hover opened the panel' : 'hover ignored, tap needed'}`,
          );
        });
      button('Tap (click)', async () => {
        s.closeAll();
        (
          s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement
        ).click();
        await s.updateComplete;
        log('click: ' + (s.value || 'none'));
      });
    },
    code: "for (const type of ['mouse', 'touch', 'pen']) button(`Hover with ${type}`, async () => { s.closeAll(); s.shadowRoot!.querySelector('[data-id=products]')!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: type })); await wait(s.openDelay + 80); log(`${type}: ${s.value ? 'hover opened the panel' : 'hover ignored, tap needed'}`); });\nbutton('Tap (click)', async () => { s.closeAll(); (s.shadowRoot!.querySelector('[data-id=products]') as HTMLElement).click(); await s.updateComplete; log('click: ' + (s.value || 'none')); });",
  },
);
