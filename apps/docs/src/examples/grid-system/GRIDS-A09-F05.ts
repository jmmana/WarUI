import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F05',
  'Many instances on one page',
  'Stays light with hundreds of instances, for example in a dashboard grid, by sharing styles, formatters and observers and creating heavy parts only when visible. Memory and start-up cost are shown.',
  {
    setup: async (demo) => {
      const { s, log, button, make } = demo;
      button('Add 20 instances', () => {
        const n = s.constructor as typeof s.constructor & {
          getSharedObserverStats(): unknown;
        };
        for (let i = 0; i < 20; i++) make();
        log(`observers: ${JSON.stringify(n.getSharedObserverStats())}`);
      });
    },
    code: "button('Add 20 instances', () => { const n = s.constructor as typeof s.constructor & { getSharedObserverStats(): unknown }; for (let i = 0; i < 20; i++) make(); log(`observers: ${JSON.stringify(n.getSharedObserverStats())}`); });",
  },
);
