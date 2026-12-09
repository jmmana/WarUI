import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F09',
  'Non-blocking warnings with acknowledgement',
  'Warnings stop once and let the user continue after acknowledging.',
  {
    setup: ({ s, log, button }) => {
      const shown = () =>
        log(
          s
            .shadowRoot!.querySelector('.errors, .warnings')
            ?.textContent?.replace(/\s+/g, ' ')
            .trim() || 'no messages',
        );
      s.validators = {
        cart: () => ({ warnings: ['Total is unusually high'] }),
      };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        shown();
        log(s.getState().id);
      });
      button('Continue anyway', async () => {
        s.acknowledge();
        await s.next();
        log(s.getState().id);
      });
    },
    code: "const shown = () => log(s.shadowRoot!.querySelector('.errors, .warnings')?.textContent?.replace(/\\s+/g, ' ').trim() || 'no messages');\ns.validators = { cart: () => ({ warnings: ['Total is unusually high'] }) };\nbutton('Next', async () => { await s.next(); await s.updateComplete; shown(); log(s.getState().id); });\nbutton('Continue anyway', async () => { s.acknowledge(); await s.next(); log(s.getState().id); });",
  },
);
