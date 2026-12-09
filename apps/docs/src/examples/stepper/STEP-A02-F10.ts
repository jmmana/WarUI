import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F10',
  'beforeEnter Guards and Redirects',
  'beforeEnter can refuse or return another step id.',
  {
    setup: ({ s, log, button }) => {
      let loggedIn = false;
      s.updateStep('pay', { beforeEnter: () => (loggedIn ? true : 'address') });
      button('Go to Payment', async () => {
        await s.goTo('pay');
        await new Promise((done) => setTimeout(done, 40));
        log(s.getState().id);
      });
      button('Log in', () => {
        loggedIn = true;
        log('logged in');
      });
    },
    code: "let loggedIn = false;\ns.updateStep('pay', { beforeEnter: () => (loggedIn ? true : 'address') });\nbutton('Go to Payment', async () => { await s.goTo('pay'); await new Promise((done) => setTimeout(done, 40)); log(s.getState().id); });\nbutton('Log in', () => { loggedIn = true; log('logged in'); });",
  },
);
