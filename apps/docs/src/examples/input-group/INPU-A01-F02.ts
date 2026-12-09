import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F02',
  'Icon addons',
  'Icons are decorative until made clickable; then they are buttons that raise war-icon-click.',
  {
    attributes: [
      ['label', 'Search'],
      ['prefix-icon', '\ud83d\udd0d'],
      ['suffix-icon', '\u2709'],
    ],
    setup: ({ g, button }) => {
      button('Toggle clickable', () => (g.iconClickable = !g.iconClickable));
    },
    code: "button('Toggle clickable', () => (g.iconClickable = !g.iconClickable));",
  },
);
