import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F12',
  'Item tooltips and previews',
  'A tooltip or preview follows the hovered or focused option.',
  {
    attributes: [['label', 'Previews']],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'a', text: 'Annual', tooltip: 'Billed once a year' },
        { value: 'm', text: 'Monthly', tooltip: 'Billed every month' },
      ];
      button('Use a preview template', () => {
        s.previewTemplate = (item) => `${item.text}: ${item.tooltip}`;
      });
      button('Focus', () => s.focus());
    },
    code: "s.items = [{ value: 'a', text: 'Annual', tooltip: 'Billed once a year' }, { value: 'm', text: 'Monthly', tooltip: 'Billed every month' }];\nbutton('Use a preview template', () => { s.previewTemplate = (item) => `${item.text}: ${item.tooltip}`; });\nbutton('Focus', () => s.focus());",
  },
);
