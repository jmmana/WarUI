import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F10',
  'Mixed trigger per item',
  'Lets each item choose its own trigger and behaviour, such as one opening on hover and another going straight to a link, so the menu fits its content. Defaults come from the menu.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.items = s.items.map((i) =>
        i.id === 'products'
          ? { ...i, trigger: 'hover' as const }
          : i.id === 'solutions'
            ? { ...i, trigger: 'click' as const }
            : i.id === 'docs'
              ? { ...i, trigger: 'both' as const }
              : i,
      );
      button('Hover each', async () => {
        for (const id of ['products', 'solutions', 'docs']) {
          s.closeAll();
          s.shadowRoot!.querySelector(`[data-id=${id}]`)!.dispatchEvent(
            new PointerEvent('pointerenter', { pointerType: 'mouse' }),
          );
          await wait(s.openDelay + 80);
          log(`${id}: ${s.value === id ? 'opens on hover' : 'ignores hover'}`);
        }
      });
    },
    code: "s.items = s.items.map((i) => i.id === 'products' ? { ...i, trigger: 'hover' as const } : i.id === 'solutions' ? { ...i, trigger: 'click' as const } : i.id === 'docs' ? { ...i, trigger: 'both' as const } : i);\nbutton('Hover each', async () => { for (const id of ['products', 'solutions', 'docs']) { s.closeAll(); s.shadowRoot!.querySelector(`[data-id=${id}]`)!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); await wait(s.openDelay + 80); log(`${id}: ${s.value === id ? 'opens on hover' : 'ignores hover'}`); } });",
  },
);
