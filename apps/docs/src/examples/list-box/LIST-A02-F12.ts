import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F12',
  'Selection summary',
  'A summary line follows the selection.',
  {
    attributes: [
      ['label', 'Summary'],
      ['multiple', true],
      ['summary', true],
    ],
    setup: ({ s, button }) => {
      button('Custom summary', () => {
        s.summaryTemplate = (items) =>
          items.map((i) => i.text).join(' + ') || 'Nothing yet';
      });
    },
    code: "button('Custom summary', () => { s.summaryTemplate = (items) => items.map((i) => i.text).join(' + ') || 'Nothing yet'; });",
  },
);
