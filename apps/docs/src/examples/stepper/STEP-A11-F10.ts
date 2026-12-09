import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F10',
  'SessionStorage Scope',
  'storage="session" keeps progress for this tab only.',
  {
    setup: ({ s, stage, log, button }) => {
      const key = `s-${stage.className}`;
      s.storage = 'session';
      s.persistKey = key;
      button('Next', async () => {
        await s.next();
        log(
          `session: ${Boolean(sessionStorage.getItem(key))}, local: ${Boolean(localStorage.getItem(key))}`,
        );
      });
      button('Clear', () => s.clearSaved());
    },
    code: "const key = `s-${stage.className}`;\ns.storage = 'session';\ns.persistKey = key;\nbutton('Next', async () => { await s.next(); log(`session: ${Boolean(sessionStorage.getItem(key))}, local: ${Boolean(localStorage.getItem(key))}`); });\nbutton('Clear', () => s.clearSaved());",
  },
);
