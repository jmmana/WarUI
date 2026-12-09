import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F04',
  'Label Placement: End, Bottom, Top',
  'label-placement moves the text around the marker.',
  {
    setup: ({ s, log, button }) => {
      for (const place of ['end', 'bottom', 'top'] as const)
        button(place, () => {
          s.labelPlacement = place;
          log(`label ${place}`);
        });
    },
    code: "for (const place of ['end', 'bottom', 'top'] as const) button(place, () => { s.labelPlacement = place; log(`label ${place}`); });",
  },
);
