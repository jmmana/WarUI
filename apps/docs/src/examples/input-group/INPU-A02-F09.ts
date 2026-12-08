import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F09',
  'Responsive layout rules',
  'Below the breakpoint width the group stacks its parts.',
  {
    attributes: [
      ['label', 'Newsletter'],
      ['prefix', '@'],
      ['action-label', 'Join'],
    ],
    setup: ({ g, button }) => {
      g.breakpoint = 320;
      g.block = true;
      for (const width of ['16rem', '32rem'])
        button(width, () => (g.width = width));
    },
    code: "g.breakpoint = 320;\ng.block = true;\nfor (const width of ['16rem', '32rem']) button(width, () => (g.width = width));",
  },
);
