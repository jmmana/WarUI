import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F09',
  'Initial Step Selection',
  'default-step opens a step by id or index.',
  {
    setup: ({ s, log, button, make }) => {
      const other = make({ 'default-step': 'pay' });
      button('Where did they start?', () =>
        log(`first ${s.getState().id}, second ${other.getState().id}`),
      );
    },
    code: "const other = make({ 'default-step': 'pay' });\nbutton('Where did they start?', () => log(`first ${s.getState().id}, second ${other.getState().id}`));",
  },
);
