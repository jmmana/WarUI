import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F08',
  'Radius and shape',
  'The outline can be square, rounded, pill or any radius.',
  {
    attributes: [
      ['label', 'Search'],
      ['prefix', '\ud83d\udd0d'],
      ['action-label', 'Go'],
    ],
    setup: ({ g, button }) => {
      for (const shape of ['square', 'rounded', 'pill'] as const)
        button(shape, () => (g.shape = shape));
      button('1rem radius', () => (g.radius = '1rem'));
    },
    code: "for (const shape of ['square', 'rounded', 'pill'] as const) button(shape, () => (g.shape = shape));\nbutton('1rem radius', () => (g.radius = '1rem'));",
  },
);
