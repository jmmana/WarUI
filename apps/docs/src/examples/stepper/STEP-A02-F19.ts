import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F19',
  'Flow State Snapshot and Restore',
  'The snapshot holds position, completed, skipped and visited steps.',
  {
    setup: ({ s, log, button }) => {
      let saved: ReturnType<typeof s.getSnapshot> | null = null;
      button('Work', async () => {
        await s.next();
        await s.skip();
        saved = s.getSnapshot();
        log(saved);
      });
      button('Reset', () => {
        s.reset();
      });
      button('Restore', async () => {
        if (saved) s.restore(saved);
        await s.updateComplete;
        log(s.getState().id);
      });
    },
    code: "let saved: ReturnType<typeof s.getSnapshot> | null = null;\nbutton('Work', async () => { await s.next(); await s.skip(); saved = s.getSnapshot(); log(saved); });\nbutton('Reset', () => { s.reset(); });\nbutton('Restore', async () => { if (saved) s.restore(saved); await s.updateComplete; log(s.getState().id); });",
  },
);
