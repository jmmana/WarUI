import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F06',
  'Numbering systems and digits',
  'numberingSystem writes counts with native digits.',
  {
    setup: ({ d, button }) => {
      d.items = [{ id: 'a', label: 'الرسائل', count: 2048 }];
      d.lang = 'ar';
      d.numberingSystem = 'arab';
      button('Latin digits', () => {
        d.numberingSystem = 'latn';
        d.requestUpdate();
        void d.show();
      });
    },
    code: "d.items = [{ id: 'a', label: 'الرسائل', count: 2048 }];\nd.lang = 'ar';\nd.numberingSystem = 'arab';\nbutton('Latin digits', () => { d.numberingSystem = 'latn'; d.requestUpdate(); void d.show(); });",
  },
);
