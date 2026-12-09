import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A11-F02',
  'Large data sets',
  'Handles very large the menu items and panels by aggregating, sampling or windowing, keeping interaction and accessibility correct and showing what is hidden. The method can be chosen.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Add 500 items', async () => {
        const t = performance.now();
        s.overflow = 'more';
        s.items = Array.from({ length: 200 }, (_, i) => ({
          id: `i${i}`,
          label: `Item ${i}`,
          sections: [
            { heading: 'Section', links: [{ label: `Link ${i}`, href: '#' }] },
          ],
        }));
        await s.updateComplete;
        log(`500 items drawn in ${Math.round(performance.now() - t)} ms`);
      });
    },
    code: "button('Add 500 items', async () => { const t = performance.now(); s.overflow = 'more'; s.items = Array.from({ length: 200 }, (_, i) => ({ id: `i${i}`, label: `Item ${i}`, sections: [{ heading: 'Section', links: [{ label: `Link ${i}`, href: '#' }] }] })); await s.updateComplete; log(`500 items drawn in ${Math.round(performance.now() - t)} ms`); });",
  },
);
