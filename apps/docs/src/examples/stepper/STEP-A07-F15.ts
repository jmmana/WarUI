import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F15',
  'Summary, review and completion slots',
  'The completed slot shows after finishing.',
  {
    setup: ({ s, log, button, el }) => {
      s.append(el('div', 'Order placed. Thank you!', { slot: 'completed' }));
      button('Finish', async () => {
        await s.goTo('review');
        await s.finish();
        log(s.getState().finished);
      });
      button('Start over', () => s.reset());
    },
    code: "s.append(el('div', 'Order placed. Thank you!', { slot: 'completed' }));\nbutton('Finish', async () => { await s.goTo('review'); await s.finish(); log(s.getState().finished); });\nbutton('Start over', () => s.reset());",
  },
);
