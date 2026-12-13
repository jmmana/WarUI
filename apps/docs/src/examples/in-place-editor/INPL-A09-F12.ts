import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F12',
  'Vertical and complex scripts',
  'Supports labels in vertical writing modes and scripts with taller line heights or joined letters, adjusting spacing and clipping so text is never cut. Rotation of labels follows the writing mode.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { writingMode: 'vertical-rl', lineHeight: 2 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const style =
          s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { writingMode: 'vertical-rl', lineHeight: 2 });
await s.updateComplete;
const style = s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';`,
  },
);
