import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F04',
  'Density and size scales',
  'Density and size scales change spacing.',
  {
    attributes: [
      ['label', 'Scale'],
      ['prefix', '#'],
      ['suffix', 'kg'],
    ],
    setup: ({ g, button }) => {
      for (const [size, density] of [
        ['sm', 'compact'],
        ['md', 'default'],
        ['lg', 'comfortable'],
      ] as const)
        button(`${size} ${density}`, () => {
          g.size = size;
          g.density = density;
        });
    },
    code: "for (const [size, density] of [['sm', 'compact'], ['md', 'default'], ['lg', 'comfortable']] as const) button(`${size} ${density}`, () => { g.size = size; g.density = density; });",
  },
);
