import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F12',
  'Print and static rendering',
  'The inline popover is part of the page and prints as a note.',
  {
    attributes: [
      ['inline', true],
      ['print-mode', 'note'],
      ['heading', 'Footnote'],
      ['content', 'Printed together with the page.'],
    ],
    setup: ({ doc, button }) => {
      button('Print preview', () => doc.defaultView?.print());
    },
    code: "button('Print preview', () => doc.defaultView?.print());",
  },
);
