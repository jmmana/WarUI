import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F01',
  'Synchronous per-step validator',
  'A validator returns true or the message to show.',
  {
    setup: ({ s, log, button }) => {
      const shown = () =>
        log(
          s
            .shadowRoot!.querySelector('.errors, .warnings')
            ?.textContent?.replace(/\s+/g, ' ')
            .trim() || 'no messages',
        );
      let items = 0;
      s.validators = { cart: () => items > 0 || 'Add at least one item' };
      button('Next', async () => {
        await s.next();
        await s.updateComplete;
        shown();
        log(s.getState().id);
      });
      button('Add an item', () => {
        items++;
        log(`${items} item`);
      });
    },
    code: "const shown = () => log(s.shadowRoot!.querySelector('.errors, .warnings')?.textContent?.replace(/\\s+/g, ' ').trim() || 'no messages');\nlet items = 0;\ns.validators = { cart: () => items > 0 || 'Add at least one item' };\nbutton('Next', async () => { await s.next(); await s.updateComplete; shown(); log(s.getState().id); });\nbutton('Add an item', () => { items++; log(`${items} item`); });",
  },
);
