import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A04-F11',
  'Animation performance budget',
  'When a layout pass takes longer than performanceBudget the masonry stops animating and reports it.',
  {
    attributes: [
      ['animated', ''],
      ['performance-budget', '0.001'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      s.addEventListener('war-budget-exceeded', (e) =>
        log(
          `over budget: ${e.detail.duration.toFixed(2)} ms > ${e.detail.budget} ms`,
        ),
      );
      button('Layout again', () => s.layout());
      button('Raise budget', () => {
        s.performanceBudget = 1000;
        log('budget 1000 ms');
      });
    },
    code: "await s.updateComplete;\ns.layout();\ns.addEventListener('war-budget-exceeded', (e) => log(`over budget: ${e.detail.duration.toFixed(2)} ms > ${e.detail.budget} ms`));\nbutton('Layout again', () => s.layout());\nbutton('Raise budget', () => { s.performanceBudget = 1000; log('budget 1000 ms'); });",
  },
);
