import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F20',
  'Adjacent Step Preloading',
  'Load the next step data when a step opens.',
  {
    attributes: [['panel-mode', 'lazy']],
    setup: ({ s, log, button }) => {
      const cache = new Set<string>();
      s.on('step-change', (event) => {
        const next = s.steps[(event.detail.to as number) + 1];
        if (next && !cache.has(next.id!)) {
          cache.add(next.id!);
          log(`preloaded ${next.id}`);
        }
      });
      button('Next', () => s.next());
    },
    code: "const cache = new Set<string>();\ns.on('step-change', (event) => { const next = s.steps[(event.detail.to as number) + 1]; if (next && !cache.has(next.id!)) { cache.add(next.id!); log(`preloaded ${next.id}`); } });\nbutton('Next', () => s.next());",
  },
);
