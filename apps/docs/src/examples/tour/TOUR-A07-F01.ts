import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F01',
  'Role and accessible name',
  'The card is a dialog named by the step title and described by its content.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Read name', () => {
        const group = s.shadowRoot!.querySelector('[role="group"]')!;
        const card = s.shadowRoot!.querySelector('[role="dialog"]');
        log(
          `${group.getAttribute('aria-label')} / ${card?.getAttribute('aria-labelledby')} = ${s.shadowRoot!.querySelector('#title')?.textContent?.trim()}`,
        );
      });
      button('Own label', () => (s.label = 'Billing tour'));
    },
    code: "show();\nbutton('Read name', () => { const group = s.shadowRoot!.querySelector('[role=\"group\"]')!; const card = s.shadowRoot!.querySelector('[role=\"dialog\"]'); log(`${group.getAttribute('aria-label')} / ${card?.getAttribute('aria-labelledby')} = ${s.shadowRoot!.querySelector('#title')?.textContent?.trim()}`); });\nbutton('Own label', () => (s.label = 'Billing tour'));",
  },
);
