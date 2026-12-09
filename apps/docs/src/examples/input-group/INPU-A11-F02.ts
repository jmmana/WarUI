import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F02',
  'Large data sets',
  'With 10,000 suggestions only eight rows are rendered and the rest are counted.',
  {
    attributes: [['label', 'Type "item"']],
    setup: ({ g, log, button }) => {
      g.suggestions = Array.from({ length: 10000 }, (_, i) => `item ${i}`);
      button('Count rows', () =>
        log(
          `${g.shadowRoot!.querySelectorAll('[role=option]').length} rows rendered`,
        ),
      );
    },
    code: "g.suggestions = Array.from({ length: 10000 }, (_, i) => `item ${i}`);\nbutton('Count rows', () => log(`${g.shadowRoot!.querySelectorAll('[role=option]').length} rows rendered`));",
  },
);
