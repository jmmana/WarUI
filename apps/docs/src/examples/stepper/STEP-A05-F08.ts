import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F08',
  'Progress-Aware Connectors',
  'The connector after a completed step is filled.',
  {
    setup: ({ s, log, button }) => {
      const fills = () =>
        log(
          [...s.shadowRoot!.querySelectorAll<HTMLElement>('.connector')]
            .map((c) => c.style.getPropertyValue('--_c'))
            .join('% ') + '%',
        );
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        fills();
      });
    },
    code: "const fills = () => log([...s.shadowRoot!.querySelectorAll<HTMLElement>('.connector')].map((c) => c.style.getPropertyValue('--_c')).join('% ') + '%');\nbutton('Next', async () => { await s.next(); await s.updateComplete; fills(); });",
  },
);
