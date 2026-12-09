import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F15',
  'Snapshot Expiry (TTL)',
  'Snapshots older than ttl milliseconds are ignored.',
  {
    setup: ({ s, log, button }) => {
      let now = 0;
      s.clock = () => now;
      s.ttl = 1000;
      let saved: ReturnType<typeof s.getSnapshot> | null = null;
      button('Save on step 2', async () => {
        await s.next();
        saved = s.getSnapshot();
        s.activeStep = 0;
      });
      button('Restore at 0.5s', () => {
        now = 500;
        log(`restored: ${saved && s.restore(saved)}`);
      });
      button('Restore at 5s', () => {
        now = 5000;
        log(`restored: ${saved && s.restore(saved)}`);
      });
    },
    code: "let now = 0;\ns.clock = () => now;\ns.ttl = 1000;\nlet saved: ReturnType<typeof s.getSnapshot> | null = null;\nbutton('Save on step 2', async () => { await s.next(); saved = s.getSnapshot(); s.activeStep = 0; });\nbutton('Restore at 0.5s', () => { now = 500; log(`restored: ${saved && s.restore(saved)}`); });\nbutton('Restore at 5s', () => { now = 5000; log(`restored: ${saved && s.restore(saved)}`); });",
  },
);
