import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F04',
  'Addon variants',
  'addonVariant switches the addon styling.',
  {
    attributes: [
      ['label', 'Website'],
      ['prefix', 'https://'],
    ],
    setup: ({ g, button }) => {
      for (const variant of ['filled', 'plain', 'accent'] as const)
        button(variant, () => (g.addonVariant = variant));
    },
    code: "for (const variant of ['filled', 'plain', 'accent'] as const) button(variant, () => (g.addonVariant = variant));",
  },
);
