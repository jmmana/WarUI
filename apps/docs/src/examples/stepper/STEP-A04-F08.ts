import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F08',
  'Size Presets',
  'size scales markers and text.',
  {
    setup: ({ s, log, button }) => {
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, async () => {
          s.size = size;
          await s.updateComplete;
          log(
            `${size}: marker ${Math.round(s.shadowRoot!.querySelector('.marker')!.getBoundingClientRect().width)}px`,
          );
        });
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) button(size, async () => { s.size = size; await s.updateComplete; log(`${size}: marker ${Math.round(s.shadowRoot!.querySelector('.marker')!.getBoundingClientRect().width)}px`); });",
  },
);
