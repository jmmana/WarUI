import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F15',
  'Selective Subscriptions in Controlled Mode',
  'Listen only to the events you need.',
  {
    setup: ({ s, log, button }) => {
      const stop = s.on('step-change', (event) =>
        log(`step ${event.detail.step}`),
      );
      button('Next', () => s.next());
      button('Unsubscribe', () => {
        stop();
        log('unsubscribed');
      });
    },
    code: "const stop = s.on('step-change', (event) => log(`step ${event.detail.step}`));\nbutton('Next', () => s.next());\nbutton('Unsubscribe', () => { stop(); log('unsubscribed'); });",
  },
);
