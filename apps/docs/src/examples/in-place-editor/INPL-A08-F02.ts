import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F02',
  'Light, dark and auto themes',
  'Ships light and dark themes that follow the system or a page setting and switch without flicker. Every colour in the WarInPlaceEditor is tuned for each theme.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { theme: 'dark' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const dark = s.resolvedTheme;
        s.theme = 'light';
        await s.updateComplete;
        void dark;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { theme: 'dark' });
await s.updateComplete;
const dark = s.resolvedTheme;
s.theme = 'light';
await s.updateComplete;`,
  },
);
