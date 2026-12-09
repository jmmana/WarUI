import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A01-F05',
  'Item descriptions and secondary text',
  'Secondary text at two densities.',
  {
    setup: ({ bar, button }) => {
      bar.items = [
        {
          id: 'p',
          label: 'Plans',
          description: 'Pricing',
          children: [{ id: 'f', label: 'Free', description: 'For one person' }],
        },
      ];
      for (const value of ['compact', 'comfortable', 'spacious'] as const)
        button(value, () => {
          bar.density = value;
        });
    },
    code: "bar.items = [{ id: 'p', label: 'Plans', description: 'Pricing', children: [{ id: 'f', label: 'Free', description: 'For one person' }] }];\nfor (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { bar.density = value; });",
  },
);
