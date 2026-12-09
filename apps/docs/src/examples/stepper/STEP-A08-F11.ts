import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F11',
  'Configurable focus management on step change',
  'focus-target chooses panel, header, field or nothing.',
  {
    setup: ({ s, log, button }) => {
      for (const target of ['panel', 'header', 'none'] as const)
        button(target, async () => {
          s.focusTarget = target;
          await s.next();
          await s.updateComplete;
          await new Promise((done) => setTimeout(done, 40));
          const node = s.shadowRoot!.activeElement as HTMLElement | null;
          log(
            `${target}: ${node?.dataset.panel ? 'panel' : node?.dataset.header ? 'header' : 'unchanged'}`,
          );
        });
    },
    code: "for (const target of ['panel', 'header', 'none'] as const) button(target, async () => { s.focusTarget = target; await s.next(); await s.updateComplete; await new Promise((done) => setTimeout(done, 40)); const node = s.shadowRoot!.activeElement as HTMLElement | null; log(`${target}: ${node?.dataset.panel ? 'panel' : node?.dataset.header ? 'header' : 'unchanged'}`); });",
  },
);
