import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F02',
  'Keyboard map',
  'Every key the element answers to is listed and can be remapped.',
  {
    setup: ({ s, log, button, show }) => {
      s.showKeymap = true;
      show();
      button('Remap a key', () => {
        s.keymap = { n: 'next' };
        log(s.keys);
      });
    },
    code: "s.showKeymap = true;\nshow();\nbutton('Remap a key', () => { s.keymap = { n: 'next' }; log(s.keys); });",
  },
);
