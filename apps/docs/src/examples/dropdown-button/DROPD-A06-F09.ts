import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F09',
  'Typography and number styling',
  'Font family, size scale and number formats are configurable.',
  {
    setup: ({ d, button }) => {
      d.items = [{ id: 'a', label: 'Total', amount: 1234567.891 }];
      d.numberFormat = { maximumFractionDigits: 1 };
      button('Serif, larger', () => {
        d.style.setProperty(
          '--war-dropdown-button-font-family',
          'Georgia, serif',
        );
        d.style.setProperty('--war-dropdown-button-font-scale', '1.3');
      });
    },
    code: "d.items = [{ id: 'a', label: 'Total', amount: 1234567.891 }];\nd.numberFormat = { maximumFractionDigits: 1 };\nbutton('Serif, larger', () => {\n  d.style.setProperty('--war-dropdown-button-font-family', 'Georgia, serif');\n  d.style.setProperty('--war-dropdown-button-font-scale', '1.3');\n});",
  },
);
