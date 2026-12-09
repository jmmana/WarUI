import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F02',
  "aria-current='step' on the active step",
  'Only the active header carries aria-current="step".',
  {
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('[data-header]')]
            .map((n) => n.getAttribute('aria-current') ?? '-')
            .join(' '),
        );
      button('Read', read);
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        read();
      });
    },
    code: "const read = () => log([...s.shadowRoot!.querySelectorAll('[data-header]')].map((n) => n.getAttribute('aria-current') ?? '-').join(' '));\nbutton('Read', read);\nbutton('Next', async () => { await s.next(); await s.updateComplete; read(); });",
  },
);
