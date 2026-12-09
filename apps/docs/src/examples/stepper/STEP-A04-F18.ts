import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F18',
  'Overflow: Collapsing Steps',
  'max-visible keeps the first, last and nearby steps and shows gaps.',
  {
    attributes: [['max-visible', '5']],
    setup: ({ s, log, button }) => {
      s.steps = Array.from({ length: 14 }, (_, i) => ({
        id: `s${i + 1}`,
        label: `Step ${i + 1}`,
        content: `Content ${i + 1}`,
      }));
      button('Go to 7', async () => {
        await s.goTo(6);
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('li')]
            .map((li) => li.querySelector('.label')?.textContent!.trim() ?? '…')
            .join(', '),
        );
      });
    },
    code: "s.steps = Array.from({ length: 14 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Go to 7', async () => { await s.goTo(6); await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('li')].map((li) => li.querySelector('.label')?.textContent!.trim() ?? '…').join(', ')); });",
  },
);
