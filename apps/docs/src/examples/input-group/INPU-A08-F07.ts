import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F07',
  'Brand theming kit',
  'A brand colour produces a theme and its contrast ratio.',
  {
    attributes: [
      ['label', 'Brand'],
      ['prefix', '\u2605'],
      ['action-label', 'Buy'],
    ],
    setup: ({ g, log, button }) => {
      const Group = g.constructor as unknown as {
        createTheme(brand: string): {
          tokens: Record<string, string>;
          contrast: number;
        };
      };
      for (const brand of ['#6d28d9', '#facc15', '#0f766e'])
        button(brand, () => {
          const theme = Group.createTheme(brand);
          for (const [name, value] of Object.entries(theme.tokens))
            g.style.setProperty(name, value);
          log(`contrast ${theme.contrast}:1`);
        });
    },
    code: "const Group = g.constructor as unknown as { createTheme(brand: string): { tokens: Record<string, string>; contrast: number } };\nfor (const brand of ['#6d28d9', '#facc15', '#0f766e']) button(brand, () => { const theme = Group.createTheme(brand); for (const [name, value] of Object.entries(theme.tokens)) g.style.setProperty(name, value); log(`contrast ${theme.contrast}:1`); });",
  },
);
