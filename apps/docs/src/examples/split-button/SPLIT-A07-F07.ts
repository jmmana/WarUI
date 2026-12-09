import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F07',
  'Runtime lang and dir mutation reactivity preserving menu & selection state',
  'Changing lang or dir keeps the menu open and the selection.',
  {
    setup: ({ d, log, button }) => {
      d.closeOnOutside = false;
      d.promoteOnSelect = true;
      d.selectedItemId = 'template';
      button('Arabic, rtl', () => {
        d.lang = 'ar';
        d.dir = 'rtl';
        log(`open=${d.open} selected=${d.selectedItemId}`);
      });
      button('English, ltr', () => {
        d.lang = 'en';
        d.dir = 'ltr';
        log(`open=${d.open} selected=${d.selectedItemId}`);
      });
      button('Open', () => d.show());
    },
    code: "d.closeOnOutside = false;\nd.promoteOnSelect = true;\nd.selectedItemId = 'template';\nbutton('Arabic, rtl', () => { d.lang = 'ar'; d.dir = 'rtl'; log(`open=${d.open} selected=${d.selectedItemId}`); });\nbutton('English, ltr', () => { d.lang = 'en'; d.dir = 'ltr'; log(`open=${d.open} selected=${d.selectedItemId}`); });\nbutton('Open', () => d.show());",
  },
);
