import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F16',
  'Versioned Snapshots & Migration',
  'migrate upgrades snapshots of an older version.',
  {
    setup: ({ s, log, button }) => {
      const old = {
        version: 1,
        at: Date.now(),
        active: 'payment',
        completed: [],
        visited: [],
        skipped: [],
        values: {},
      };
      s.version = 2;
      button('Without migrate', () => log(`restored: ${s.restore(old)}`));
      button('With migrate', async () => {
        s.migrate = (state) => ({ ...state, version: 2, active: 'pay' });
        log(`restored: ${s.restore(old)}`);
        await s.updateComplete;
        log(s.getState().id);
      });
    },
    code: "const old = { version: 1, at: Date.now(), active: 'payment', completed: [], visited: [], skipped: [], values: {} };\ns.version = 2;\nbutton('Without migrate', () => log(`restored: ${s.restore(old)}`));\nbutton('With migrate', async () => { s.migrate = (state) => ({ ...state, version: 2, active: 'pay' }); log(`restored: ${s.restore(old)}`); await s.updateComplete; log(s.getState().id); });",
  },
);
