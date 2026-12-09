import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F13',
  'error Event and Error Codes',
  'war-error carries a code such as unknown-step or storage.',
  {
    setup: ({ s, log, button }) => {
      s.on('error', (event) =>
        log(`${event.detail.code ?? 'error'}: ${event.detail.message}`),
      );
      button('Unknown step', () => s.goTo('nowhere'));
      button('Broken storage', async () => {
        s.storage = {
          get: () => null,
          set: () => {
            throw new Error('quota');
          },
          remove: () => {},
        };
        s.persistKey = 'x';
        await s.next();
      });
    },
    code: "s.on('error', (event) => log(`${event.detail.code ?? 'error'}: ${event.detail.message}`));\nbutton('Unknown step', () => s.goTo('nowhere'));\nbutton('Broken storage', async () => { s.storage = { get: () => null, set: () => { throw new Error('quota'); }, remove: () => {} }; s.persistKey = 'x'; await s.next(); });",
  },
);
