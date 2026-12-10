import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F24',
  'Right-to-left tab strips',
  'In a right-to-left context the strip mirrors and the arrow keys follow.',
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
