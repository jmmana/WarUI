import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F07',
  'Modal and non-modal modes',
  'Modal blocks the page; non-modal and dock modes keep it usable.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, button }) => {
      button('Modal', () => {
        s.mode = 'overlay';
        s.modal = true;
        s.open();
      });
      button('Non-modal', () => {
        s.close();
        s.mode = 'overlay';
        s.modal = false;
        s.open();
      });
      button('Dock', () => {
        s.close();
        s.mode = 'dock';
        s.open();
      });
    },
    code: "button('Modal', () => { s.mode = 'overlay'; s.modal = true; s.open(); });\nbutton('Non-modal', () => { s.close(); s.mode = 'overlay'; s.modal = false; s.open(); });\nbutton('Dock', () => { s.close(); s.mode = 'dock'; s.open(); });",
  },
);
