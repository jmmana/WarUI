import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F20',
  'Direction-aware styling',
  'All spacing and borders use logical properties, so right-to-left needs no extra CSS.',
  {
    setup: ({ s, button }) => {
      button('Right to left', () => {
        s.dir = 'rtl';
      });
      button('Left to right', () => {
        s.dir = 'ltr';
      });
    },
    code: "button('Right to left', () => { s.dir = 'rtl'; });\nbutton('Left to right', () => { s.dir = 'ltr'; });",
  },
);
