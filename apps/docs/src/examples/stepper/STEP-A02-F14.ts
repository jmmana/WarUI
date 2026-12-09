import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F14',
  'Branch Switching and Orphaned Step State',
  'Data of a hidden branch is kept and returns with it.',
  {
    setup: ({ s, log, button }) => {
      s.steps = [
        { id: 'type', label: 'Type' },
        {
          id: 'company',
          label: 'Company',
          when: (values) => values.type === 'business',
        },
      ];
      button('Business + data', () => {
        s.setValue('type', 'business');
        s.setValue('company', { name: 'Acme' });
        log(s.values);
      });
      button('Personal', async () => {
        s.setValue('type', 'personal');
        await new Promise((done) => setTimeout(done, 60));
        log(
          `${s.getState().count} step, company still ${JSON.stringify(s.values.company)}`,
        );
      });
      button('Business again', async () => {
        s.setValue('type', 'business');
        await new Promise((done) => setTimeout(done, 60));
        log(`${s.getState().count} steps`);
      });
    },
    code: "s.steps = [{ id: 'type', label: 'Type' }, { id: 'company', label: 'Company', when: (values) => values.type === 'business' }];\nbutton('Business + data', () => { s.setValue('type', 'business'); s.setValue('company', { name: 'Acme' }); log(s.values); });\nbutton('Personal', async () => { s.setValue('type', 'personal'); await new Promise((done) => setTimeout(done, 60)); log(`${s.getState().count} step, company still ${JSON.stringify(s.values.company)}`); });\nbutton('Business again', async () => { s.setValue('type', 'business'); await new Promise((done) => setTimeout(done, 60)); log(`${s.getState().count} steps`); });",
  },
);
