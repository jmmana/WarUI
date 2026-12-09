import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F09',
  'Predictive Prefetch of Adjacent Steps',
  'Prefetch the next step data on arrival.',
  {
    setup: ({ s, log, button }) => {
      const done = new Set<string>();
      s.on('step-change', (event) => {
        const next = s.steps[(event.detail.to as number) + 1]?.id;
        if (next && !done.has(next)) {
          done.add(next);
          log(`prefetched ${next}`);
        }
      });
      button('Next', () => s.next());
    },
    code: "const done = new Set<string>();\ns.on('step-change', (event) => { const next = s.steps[(event.detail.to as number) + 1]?.id; if (next && !done.has(next)) { done.add(next); log(`prefetched ${next}`); } });\nbutton('Next', () => s.next());",
  },
);
