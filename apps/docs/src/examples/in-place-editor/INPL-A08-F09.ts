import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F09',
  'Typography and number styling',
  'Controls fonts, sizes, weights and numeric style, such as tabular figures, for labels and values, with tokens for each role. Text never overlaps the graphic.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { fontScale: 1.25, lineHeight: 1.8 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const style =
          s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { fontScale: 1.25, lineHeight: 1.8 });
await s.updateComplete;
const style = s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';`,
  },
);
