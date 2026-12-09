import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F09',
  'Index and jump to slide',
  'Jump to a slide by number or from an overview grid.',
  {
    setup: ({ s, button }) => {
      s.toolbarItems = ['overview'];
      button('goTo(2)', () => {
        s.open();
        s.goTo(2);
      });
      button('Overview', () => {
        s.open();
        s.showOverview();
      });
    },
    code: "s.toolbarItems = ['overview'];\nbutton('goTo(2)', () => { s.open(); s.goTo(2); });\nbutton('Overview', () => { s.open(); s.showOverview(); });",
  },
);
