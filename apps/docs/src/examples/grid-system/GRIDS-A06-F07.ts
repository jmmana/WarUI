import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F07',
  'Brand theming kit',
  'Generates a complete theme from a few brand values, such as the main colour, radius and font, checks contrast for every state and returns tokens a team can paste into its styles.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Brand teal', () => {
        s.brand = '#0d9488';
      });
      button('Brand orange', () => {
        s.brand = '#ea580c';
      });
      button('createTheme()', () =>
        log(
          Object.keys(
            (
              s.constructor as typeof s.constructor & {
                createTheme(b: { color: string }): {
                  tokens: Record<string, string>;
                };
              }
            ).createTheme({ color: '#7c3aed' }).tokens,
          ).slice(0, 5),
        ),
      );
      button('Reset', () => {
        s.brand = '';
      });
    },
    code: "button('Brand teal', () => { s.brand = '#0d9488'; });\nbutton('Brand orange', () => { s.brand = '#ea580c'; });\nbutton('createTheme()', () => log(Object.keys((s.constructor as typeof s.constructor & { createTheme(b: { color: string }): { tokens: Record<string, string> } }).createTheme({ color: '#7c3aed' }).tokens).slice(0, 5)));\nbutton('Reset', () => { s.brand = ''; });",
  },
);
