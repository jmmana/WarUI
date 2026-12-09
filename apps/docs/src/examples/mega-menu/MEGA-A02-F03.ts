import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F03',
  'Safe pointer triangle',
  'Keeps the panel open while the pointer travels diagonally from an item to the panel, using a safe area, so moving across other items does not switch panels. The area is invisible.',
  {
    attributes: [
      ['trigger', 'hover'],
      ['close-delay', '150'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      const run = async (safe: boolean) => {
        s.safeTriangle = safe;
        s.closeAll();
        await s.updateComplete;
        const t =
          s.shadowRoot!.querySelector<HTMLElement>('[data-id=products]')!;
        t.dispatchEvent(
          new PointerEvent('pointerenter', { pointerType: 'mouse' }),
        );
        await wait(s.openDelay + 60);
        await s.updateComplete;
        const tr = t.getBoundingClientRect();
        const panel = s.shadowRoot!.querySelector('.panel');
        if (!panel) {
          log('the panel did not open');
          return;
        }
        const pr = panel.getBoundingClientRect();
        t.dispatchEvent(
          new PointerEvent('pointerleave', {
            pointerType: 'mouse',
            clientX: tr.left + tr.width / 2,
            clientY: tr.bottom,
          }),
        );
        s.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: (tr.left + pr.left) / 2 + 20,
            clientY: (tr.bottom + pr.top) / 2 + 4,
          }),
        );
        await wait(s.closeDelay + 60);
        log(`safe triangle ${safe}: ${s.value ? 'still open' : 'closed'}`);
      };
      button('Move toward the panel (safe triangle on)', () => run(true));
      button('Same move (safe triangle off)', () => run(false));
    },
    code: "const run = async (safe: boolean) => {\n  s.safeTriangle = safe; s.closeAll(); await s.updateComplete;\n  const t = s.shadowRoot!.querySelector<HTMLElement>('[data-id=products]')!;\n  t.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); await wait(s.openDelay + 60); await s.updateComplete;\n  const tr = t.getBoundingClientRect(); const panel = s.shadowRoot!.querySelector('.panel'); if (!panel) { log('the panel did not open'); return; } const pr = panel.getBoundingClientRect();\n  t.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse', clientX: tr.left + tr.width / 2, clientY: tr.bottom }));\n  s.dispatchEvent(new PointerEvent('pointermove', { clientX: (tr.left + pr.left) / 2 + 20, clientY: (tr.bottom + pr.top) / 2 + 4 }));\n  await wait(s.closeDelay + 60);\n  log(`safe triangle ${safe}: ${s.value ? 'still open' : 'closed'}`);\n};\nbutton('Move toward the panel (safe triangle on)', () => run(true));\nbutton('Same move (safe triangle off)', () => run(false));",
  },
);
