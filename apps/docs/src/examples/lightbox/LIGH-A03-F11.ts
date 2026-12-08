import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F11',
  'Selection and favourites',
  'Marked slides show a star.',
  {
    attributes: [
      ['mode', 'dock'],
      ['selectable', true],
    ],
    setup: ({ s, log, button }) => {
      s.toolbarItems = ['select'];
      button('Mark current', () => {
        s.open();
        s.toggleSelected();
        log(s.selection);
      });
    },
    code: "s.toolbarItems = ['select'];\nbutton('Mark current', () => { s.open(); s.toggleSelected(); log(s.selection); });",
  },
);
