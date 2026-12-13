import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F03',
  'High-contrast theme',
  'Includes a dedicated high-contrast theme with strong borders, thick focus rings and pattern or symbol cues, independent of the system mode, so apps can offer it as a setting. It meets enhanced ratios.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { theme: 'high-contrast' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { theme: 'high-contrast' });
await s.updateComplete;`,
  },
);
