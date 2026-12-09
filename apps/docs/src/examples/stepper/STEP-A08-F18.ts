import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F18',
  'Minimum target size and pointer safety',
  'Headers and buttons meet a minimum size, larger with touch-targets="large".',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          `header height ${Math.round(s.shadowRoot!.querySelector('[data-header]')!.getBoundingClientRect().height)}px`,
        );
      button('Read', read);
      button('Large', async () => {
        s.touchTargets = 'large';
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log(`header height ${Math.round(s.shadowRoot!.querySelector('[data-header]')!.getBoundingClientRect().height)}px`);\nbutton('Read', read);\nbutton('Large', async () => { s.touchTargets = 'large'; await s.updateComplete; read(); });",
  },
);
