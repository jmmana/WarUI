import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F06',
  'Interactive tutorials with validation',
  'The step advances only when the answer passes the rule, with a hint and retry.',
  {
    setup: ({ s, stage, button, show }) => {
      const field = stage.querySelector<HTMLInputElement>(
        '[data-part="search"]',
      )!;
      s.steps = [
        {
          title: 'Search for an invoice number',
          text: 'Format INV- and digits.',
          target: field,
          interactive: true,
          advanceWhen: { pattern: '^INV-\\d+$' },
          hint: 'Try INV-42',
        },
        { title: 'Correct' },
      ];
      show();
      button('Check', () => s.next('button'));
    },
    code: "const field = stage.querySelector<HTMLInputElement>('[data-part=\"search\"]')!;\ns.steps = [{ title: 'Search for an invoice number', text: 'Format INV- and digits.', target: field, interactive: true, advanceWhen: { pattern: '^INV-\\\\d+$' }, hint: 'Try INV-42' }, { title: 'Correct' }];\nshow();\nbutton('Check', () => s.next('button'));",
  },
);
