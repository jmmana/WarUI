import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F20',
  'Serialize and Restore Stepper State',
  'getSnapshot() is plain data and restore() applies it.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      let saved = '';
      button('Next', async () => {
        await s.next();
        at();
      });
      button('Serialize', () => {
        saved = JSON.stringify(s.getSnapshot());
        log(saved.slice(0, 100));
      });
      button('Reset', async () => {
        s.reset();
        await s.updateComplete;
        at();
      });
      button('Restore', async () => {
        if (saved) s.restore(JSON.parse(saved) as never);
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nlet saved = '';\nbutton('Next', async () => { await s.next(); at(); });\nbutton('Serialize', () => { saved = JSON.stringify(s.getSnapshot()); log(saved.slice(0, 100)); });\nbutton('Reset', async () => { s.reset(); await s.updateComplete; at(); });\nbutton('Restore', async () => { if (saved) s.restore(JSON.parse(saved) as never); await s.updateComplete; at(); });",
  },
);
