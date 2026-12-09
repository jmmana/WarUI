import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F15',
  'Vertical Stepper in RTL',
  'Markers sit at the right of the labels.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, log, button }) => {
      s.dir = 'rtl';

      button('Positions', () => {
        const m = s
          .shadowRoot!.querySelector('.marker')!
          .getBoundingClientRect();
        const t = s
          .shadowRoot!.querySelector('.texts')!
          .getBoundingClientRect();
        log(`marker ${m.x > t.x ? 'right' : 'left'} of text`);
      });
    },
    code: "s.dir = 'rtl';\n\nbutton('Positions', () => { const m = s.shadowRoot!.querySelector('.marker')!.getBoundingClientRect(); const t = s.shadowRoot!.querySelector('.texts')!.getBoundingClientRect(); log(`marker ${m.x > t.x ? 'right' : 'left'} of text`); });",
  },
);
