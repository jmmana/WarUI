import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F07',
  'Conditional steps',
  'Steps with a `when` rule are skipped and the count adjusts.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = s.steps.map((step) =>
        step.id === 'save' ? { ...step, when: { role: 'admin' } } : step,
      );
      button('Start as viewer', () => {
        s.context = { role: 'viewer' };
        show();
        log(`${s.getState().count} steps`);
      });
      button('Start as admin', () => {
        s.context = { role: 'admin' };
        show();
        log(`${s.getState().count} steps`);
      });
    },
    code: "s.steps = s.steps.map((step) => (step.id === 'save' ? { ...step, when: { role: 'admin' } } : step));\nbutton('Start as viewer', () => { s.context = { role: 'viewer' }; show(); log(`${s.getState().count} steps`); });\nbutton('Start as admin', () => { s.context = { role: 'admin' }; show(); log(`${s.getState().count} steps`); });",
  },
);
