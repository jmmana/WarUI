import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F04',
  'Swipe and gesture support',
  'Closes drawers by swiping and moves between levels by edge swipe, with thresholds and a button for every gesture, never conflicting with scroll. Gestures can be disabled.',
  {
    attributes: [
      ['collapse-below', '99999'],
      ['mobile-mode', 'drawer'],
    ],
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      button('Open the drawer', async () => {
        await wait(60);
        s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click();
        await s.updateComplete;
        log('drawer open: ' + s.getState().mobileOpen);
      });
      button('Swipe it closed', async () => {
        const d = s.shadowRoot!.querySelector<HTMLElement>('.drawer');
        if (!d) {
          log('open the drawer first');
          return;
        }
        d.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerType: 'touch',
            clientX: 200,
            bubbles: true,
            composed: true,
          }),
        );
        doc.dispatchEvent(
          new PointerEvent('pointerup', { pointerType: 'touch', clientX: 80 }),
        );
        await s.updateComplete;
        log('drawer open: ' + s.getState().mobileOpen);
      });
    },
    code: "button('Open the drawer', async () => { await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click(); await s.updateComplete; log('drawer open: ' + s.getState().mobileOpen); });\nbutton('Swipe it closed', async () => { const d = s.shadowRoot!.querySelector<HTMLElement>('.drawer'); if (!d) { log('open the drawer first'); return; } d.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 200, bubbles: true, composed: true })); doc.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', clientX: 80 })); await s.updateComplete; log('drawer open: ' + s.getState().mobileOpen); });",
  },
);
