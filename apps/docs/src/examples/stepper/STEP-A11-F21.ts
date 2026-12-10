import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F21',
  'SSR Initial Step from Request URL',
  'server-url names the request URL, so the first render already shows the step it points at, with no flicker on hydration.',
  {
    setup: ({ s, doc, log, button }) => {
      const make = (url: string) => {
        const copy = doc.createElement('war-stepper');
        copy.urlSync = 'path';
        copy.urlParam = 'signup';
        copy.serverUrl = url;
        copy.steps = s.steps.map((step) => ({ ...step }));
        s.after(copy);
        void copy.updateComplete.then(() =>
          log(`${url} -> step ${copy.getState().id}`),
        );
        setTimeout(() => copy.remove(), 1500);
      };
      button('/signup/address', () => make('/signup/address'));
      button('/signup/pay', () => make('/signup/pay'));
      button('/signup/unknown', () => make('/signup/unknown'));
    },
    code: '<war-stepper url-sync="path" url-param="signup" server-url="/signup/billing"></war-stepper>',
  },
);
