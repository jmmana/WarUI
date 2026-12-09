import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F06',
  'Numbering systems and digits',
  'numberingSystem writes native digits.',
  {
    setup: ({ d, button }) => {
      d.items = [{ id: 'usage', label: 'الأقسام', count: 2048 }];
      d.lang = 'ar';
      d.numberingSystem = 'arab';
      button('Latin digits', () => {
        d.numberingSystem = 'latn';
      });
    },
    code: "d.items = [{ id: 'usage', label: 'الأقسام', count: 2048 }];\nd.lang = 'ar';\nd.numberingSystem = 'arab';\nbutton('Latin digits', () => { d.numberingSystem = 'latn'; });",
  },
);
