import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F03',
  'Progress indicator',
  'Progress is a count, dots or a bar, and follows skipped steps.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      for (const progress of ['count', 'dots', 'bar'] as const)
        button(progress, () => (s.progress = progress));
      button('Hide one step', () => {
        s.steps = s.steps.map((step, i) =>
          i === 1 ? { ...step, when: { flag: 'off' } } : step,
        );
        log(`${s.getState().count} steps counted`);
      });
    },
    code: "show();\nfor (const progress of ['count', 'dots', 'bar'] as const) button(progress, () => (s.progress = progress));\nbutton('Hide one step', () => { s.steps = s.steps.map((step, i) => (i === 1 ? { ...step, when: { flag: 'off' } } : step)); log(`${s.getState().count} steps counted`); });",
  },
);
