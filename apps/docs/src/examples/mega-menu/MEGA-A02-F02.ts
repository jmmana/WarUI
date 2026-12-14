import {
  warMegaMenuExample,
  slider,
  wait,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F02',
  'Hover intent and delays',
  'Waits briefly before opening and closing so accidental passes do not trigger panels, with open and close delays and intent detection for diagonal moves. Delays are configurable.',
  {
    attributes: [['trigger', 'hover']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      slider(demo, 'Open delay ms', 0, 800, 120, (n) => {
        s.openDelay = n;
      });
      slider(demo, 'Close delay ms', 0, 800, 200, (n) => {
        s.closeDelay = n;
      });
      button('Brief hover (leaves early)', async () => {
        s.closeAll();
        const t = s.shadowRoot!.querySelector('[data-id=products]')!;
        t.dispatchEvent(
          new PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
        await wait(s.openDelay / 2);
        t.dispatchEvent(
          new PointerEvent('pointerleave', { pointerType: 'mouse' }),
        );
        await wait(s.openDelay + 100);
        log('opened: ' + (s.value || 'no, the delay filtered it out'));
      });
      button('Long hover', async () => {
        s.closeAll();
        const t = s.shadowRoot!.querySelector('[data-id=products]')!;
        t.dispatchEvent(
          new PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
        await wait(s.openDelay + 100);
        log('opened: ' + (s.value || 'no'));
      });
    },
    code: "slider(demo, 'Open delay ms', 0, 800, 120, (n) => { s.openDelay = n; });\nslider(demo, 'Close delay ms', 0, 800, 200, (n) => { s.closeDelay = n; });\nbutton('Brief hover (leaves early)', async () => { s.closeAll(); const t = s.shadowRoot!.querySelector('[data-id=products]')!; t.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); await wait(s.openDelay / 2); t.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })); await wait(s.openDelay + 100); log('opened: ' + (s.value || 'no, the delay filtered it out')); });\nbutton('Long hover', async () => { s.closeAll(); const t = s.shadowRoot!.querySelector('[data-id=products]')!; t.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); await wait(s.openDelay + 100); log('opened: ' + (s.value || 'no')); });",
  },
);
