import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F05',
  'Many instances on one page',
  'Many instances share one size observer.',
  {
    setup: async ({ stage, log, button, el, make }) => {
      const { WarTour } = await import('@warlockcode/warui');
      button('Add 100', () => {
        const group = el('div');
        group.style.cssText = 'max-block-size:6rem;overflow:auto';
        stage.append(group);
        const start = performance.now();
        for (let i = 0; i < 100; i++) group.append(make());
        log(
          `${Math.round(performance.now() - start)} ms, ${JSON.stringify(WarTour.getSharedObserverStats())}`,
        );
      });
    },
    code: "const { WarTour } = await import('@warlockcode/warui');\nbutton('Add 100', () => { const group = el('div'); group.style.cssText = 'max-block-size:6rem;overflow:auto'; stage.append(group); const start = performance.now(); for (let i = 0; i < 100; i++) group.append(make()); log(`${Math.round(performance.now() - start)} ms, ${JSON.stringify(WarTour.getSharedObserverStats())}`); });",
  },
);
