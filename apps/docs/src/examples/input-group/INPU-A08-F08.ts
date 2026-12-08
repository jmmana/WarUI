import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F08',
  'Colour scales and categorical palettes',
  'A palette sets accent, addon and border colours.',
  {
    attributes: [
      ['label', 'Palette'],
      ['prefix', '\u25c6'],
      ['action-label', 'Go'],
      ['addon-variant', 'filled'],
    ],
    setup: ({ g, button }) => {
      button('Warm', () => (g.palette = ['#b45309', '#fde68a', '#d97706']));
      button('Cool', () => (g.palette = ['#1d4ed8', '#bfdbfe', '#3b82f6']));
    },
    code: "button('Warm', () => (g.palette = ['#b45309', '#fde68a', '#d97706']));\nbutton('Cool', () => (g.palette = ['#1d4ed8', '#bfdbfe', '#3b82f6']));",
  },
);
