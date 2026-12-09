import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F11',
  'Responsive breakpoint configuration (breakpoints) with batched ResizeObserver',
  'Many carousels share one ResizeObserver.',
  {
    setup: async ({ s, log, button, make }) => {
      const { WarCarousel } = await import('@warlockcode/warui');
      s.breakpoints = {
        '0': { slidesPerView: 1 },
        '500': { slidesPerView: 3 },
      };
      const others = [make(), make()];
      for (const other of others) other.breakpoints = s.breakpoints;
      button('Observers', () => log(WarCarousel.getSharedObserverStats()));
      button('Narrow them', () => {
        for (const c of [s, ...others]) c.style.inlineSize = '320px';
      });
      button('Widen them', () => {
        for (const c of [s, ...others]) c.style.inlineSize = '';
      });
    },
    code: "const { WarCarousel } = await import('@warlockcode/warui');\ns.breakpoints = { '0': { slidesPerView: 1 }, '500': { slidesPerView: 3 } };\nconst others = [make(), make()];\nfor (const other of others) other.breakpoints = s.breakpoints;\nbutton('Observers', () => log(WarCarousel.getSharedObserverStats()));\nbutton('Narrow them', () => { for (const c of [s, ...others]) c.style.inlineSize = '320px'; });\nbutton('Widen them', () => { for (const c of [s, ...others]) c.style.inlineSize = ''; });",
  },
);
