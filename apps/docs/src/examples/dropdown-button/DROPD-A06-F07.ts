import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F07',
  'Brand theming kit',
  'createTheme turns one brand colour into tokens and checks their contrast.',
  {
    setup: async ({ d, log, button }) => {
      const { createTheme } = await import('@warlockcode/warui-themes');
      for (const color of ['#7b2d8e', '#0b6e4f'])
        button(`Brand ${color}`, () => {
          const theme = createTheme({ color });
          for (const [name, value] of Object.entries(theme.tokens))
            d.style.setProperty(name, value);
          log(`contrast ok: ${theme.ok}`);
        });
    },
    code: "const { createTheme } = await import('@warlockcode/warui-themes');\nfor (const color of ['#7b2d8e', '#0b6e4f'])\n  button(`Brand ${color}`, () => {\n    const theme = createTheme({ color });\n    for (const [name, value] of Object.entries(theme.tokens)) d.style.setProperty(name, value);\n    log(`contrast ok: ${theme.ok}`);\n  });",
  },
);
