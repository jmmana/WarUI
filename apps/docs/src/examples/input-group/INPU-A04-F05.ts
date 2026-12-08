import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F05',
  'Sizes and density',
  'Size and density resize every part together.',
  {
    attributes: [
      ['label', 'Price'],
      ['prefix', '$'],
      ['action-label', 'Buy'],
    ],
    setup: ({ g, button }) => {
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => (g.size = size));
      for (const density of ['compact', 'default', 'comfortable'] as const)
        button(density, () => (g.density = density));
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) button(size, () => (g.size = size));\nfor (const density of ['compact', 'default', 'comfortable'] as const) button(density, () => (g.density = density));",
  },
);
