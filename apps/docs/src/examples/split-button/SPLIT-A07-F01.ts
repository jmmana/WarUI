import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F01',
  'Automatic RTL split anatomy mirroring (primary leading, menu trigger trailing)',
  'In right-to-left the primary button leads from the right.',
  {
    setup: ({ d, button }) => {
      d.label = 'حفظ المسودة';
      d.dir = 'rtl';
      button('Toggle dir', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "d.label = 'حفظ المسودة';\nd.dir = 'rtl';\nbutton('Toggle dir', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
