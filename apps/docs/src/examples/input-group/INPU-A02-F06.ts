import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F06',
  'Wrapping and overflow',
  'In a narrow box the parts shrink, wrap or are cut off.',
  {
    attributes: [
      ['label', 'Narrow'],
      ['prefix', 'https://'],
      ['suffix', '.example.com'],
      ['action-label', 'Check'],
    ],
    setup: ({ g, button }) => {
      g.width = '18rem';
      g.minInputWidth = '8rem';
      for (const mode of ['shrink', 'wrap', 'hide'] as const)
        button(mode, () => (g.overflow = mode));
    },
    code: "g.width = '18rem';\ng.minInputWidth = '8rem';\nfor (const mode of ['shrink', 'wrap', 'hide'] as const) button(mode, () => (g.overflow = mode));",
  },
);
