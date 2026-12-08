import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F09',
  'Resize and container responsiveness',
  'A narrow container switches to compact rows.',
  {
    attributes: [
      ['label', 'Resize'],
      ['min-size', '220'],
    ],
    setup: ({ s, button }) => {
      button('Narrow', () => {
        s.style.inlineSize = '10rem';
      });
      button('Wide', () => {
        s.style.inlineSize = '24rem';
      });
      button('resize-mode none', () => {
        s.resizeMode = 'none';
      });
    },
    code: "button('Narrow', () => { s.style.inlineSize = '10rem'; });\nbutton('Wide', () => { s.style.inlineSize = '24rem'; });\nbutton('resize-mode none', () => { s.resizeMode = 'none'; });",
  },
);
