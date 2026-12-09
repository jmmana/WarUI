import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F14',
  'Async content slots: loading, error and empty templates',
  'loading, error with retry and the empty slot cover data states.',
  {
    setup: ({ s, button, el }) => {
      const steps = s.steps;
      button('Loading', () => {
        s.loading = true;
      });
      button('Error', () => {
        s.loading = false;
        s.error = 'Could not load the steps';
      });
      button('Empty', () => {
        s.error = '';
        s.steps = [];
        s.append(el('p', 'No steps configured', { slot: 'empty' }));
      });
      button('Ready', () => {
        s.error = '';
        s.loading = false;
        s.steps = steps;
      });
    },
    code: "const steps = s.steps;\nbutton('Loading', () => { s.loading = true; });\nbutton('Error', () => { s.loading = false; s.error = 'Could not load the steps'; });\nbutton('Empty', () => { s.error = ''; s.steps = []; s.append(el('p', 'No steps configured', { slot: 'empty' })); });\nbutton('Ready', () => { s.error = ''; s.loading = false; s.steps = steps; });",
  },
);
