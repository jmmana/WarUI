import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F14',
  'Reset & Clear on Completion',
  'Clear the saved progress when the process completes.',
  {
    setup: ({ s, stage, log, button }) => {
      s.persistKey = `c-${stage.className}`;
      s.on('complete', () => {
        setTimeout(() => {
          s.reset();
          log(`saved: ${localStorage.getItem(s.persistKey)}`);
        }, 50);
      });
      button('Finish', async () => {
        await s.goTo('review');
        await s.finish();
      });
    },
    code: "s.persistKey = `c-${stage.className}`;\ns.on('complete', () => { setTimeout(() => { s.reset(); log(`saved: ${localStorage.getItem(s.persistKey)}`); }, 50); });\nbutton('Finish', async () => { await s.goTo('review'); await s.finish(); });",
  },
);
