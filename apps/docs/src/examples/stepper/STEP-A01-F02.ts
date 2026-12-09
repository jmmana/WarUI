import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F02',
  'Data-Driven Steps Array',
  'A steps array draws headers and panels.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      s.steps = Array.from({ length: 3 }, (_, i) => ({
        id: `s${i + 1}`,
        label: `Step ${i + 1}`,
        content: `Content ${i + 1}`,
      }));
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        at();
      });
      button('Back', async () => {
        await s.back();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\ns.steps = Array.from({ length: 3 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Next', async () => { await s.next(); await s.updateComplete; at(); });\nbutton('Back', async () => { await s.back(); await s.updateComplete; at(); });",
  },
);
