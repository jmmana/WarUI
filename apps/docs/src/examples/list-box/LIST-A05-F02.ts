import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F02',
  'Virtual scrolling',
  'Only the rows in view are rendered, even with 10,000 options.',
  {
    attributes: [
      ['label', '10,000 rows'],
      ['virtual', true],
      ['item-height', '32'],
      ['buffer', '4'],
      ['visible-rows', '7'],
    ],
    setup: ({ s, log, button }) => {
      s.items = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);
      button('Jump to row 5000', () => s.scrollToValue('Row 5000'));
      button('Rendered rows', () => log(s.diagnostics().nodes));
    },
    code: "s.items = Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`);\nbutton('Jump to row 5000', () => s.scrollToValue('Row 5000'));\nbutton('Rendered rows', () => log(s.diagnostics().nodes));",
  },
);
