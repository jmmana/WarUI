import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F16',
  'Forced-colors (Windows High Contrast) support',
  'System colours replace the palette. forced-colors="active" previews it.',
  {
    setup: ({ s, log, button }) => {
      button('Preview', async () => {
        s.forcedColors = 'active';
        await s.updateComplete;
        log(
          getComputedStyle(
            s.shadowRoot!.querySelector('li[data-status=active] .marker')!,
          ).backgroundColor,
        );
      });
    },
    code: "button('Preview', async () => { s.forcedColors = 'active'; await s.updateComplete; log(getComputedStyle(s.shadowRoot!.querySelector('li[data-status=active] .marker')!).backgroundColor); });",
  },
);
