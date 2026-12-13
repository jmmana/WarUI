import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F04',
  'Density and size scales',
  'Offers compact, comfortable and spacious density and small, medium and large sizes that change spacing and font size while keeping touch targets safe. Density can be inherited from the page.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { density: 'compact', size: 'sm' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { density: 'compact', size: 'sm' });
await s.updateComplete;`,
  },
);
