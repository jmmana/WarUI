import {
  warInPlaceEditorExample,
  Editor,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F07',
  'Brand theming kit',
  'Generates a complete theme from a few brand values, such as the main colour, radius and font, checks contrast for every state and returns tokens a team can paste into its styles. No design tool is needed.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { brand: `#${(0x3366cc).toString(16)}` });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const theme = Editor().createTheme({
          color: `#${(0x3366cc).toString(16)}`,
        });
        void theme;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { brand: \`#\${(0x3366cc).toString(16)}\` });
await s.updateComplete;
const theme = Editor().createTheme({ color: \`#\${(0x3366cc).toString(16)}\` });`,
  },
);
