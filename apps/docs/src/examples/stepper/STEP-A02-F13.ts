import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F13',
  'Conditional Branching with Step Visibility Predicates',
  'when() decides which steps exist from the values entered.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      s.steps = [
        { id: 'type', label: 'Type' },
        {
          id: 'company',
          label: 'Company',
          when: (values) => values.type === 'business',
        },
        { id: 'done', label: 'Done' },
      ];
      button('Business', async () => {
        s.setValue('type', 'business');
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
      button('Personal', async () => {
        s.setValue('type', 'personal');
        await new Promise((done) => setTimeout(done, 60));
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\ns.steps = [{ id: 'type', label: 'Type' }, { id: 'company', label: 'Company', when: (values) => values.type === 'business' }, { id: 'done', label: 'Done' }];\nbutton('Business', async () => { s.setValue('type', 'business'); await new Promise((done) => setTimeout(done, 60)); at(); });\nbutton('Personal', async () => { s.setValue('type', 'personal'); await new Promise((done) => setTimeout(done, 60)); at(); });",
  },
);
