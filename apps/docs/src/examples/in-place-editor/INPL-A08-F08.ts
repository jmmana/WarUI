import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F08',
  'Colour scales and categorical palettes',
  'Provides sequential, diverging and categorical palettes that are readable in colour-blind modes and in both themes, with a way to define custom ones and preview them on the text and the editing state. Palettes use tokens.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { palette: 'okabe-ito' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const colours = s.swatches(4);
        void colours;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { palette: 'okabe-ito' });
const colours = s.swatches(4);`,
  },
);
