import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F03',
  'High-contrast theme',
  'The high-contrast theme strengthens borders and focus.',
  {
    attributes: [
      ['label', 'Contrast'],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      button('High contrast', () => {
        s.theme = 'high-contrast';
      });
      button('Auto', () => {
        s.theme = 'auto';
      });
    },
    code: "button('High contrast', () => { s.theme = 'high-contrast'; });\nbutton('Auto', () => { s.theme = 'auto'; });",
  },
);
