import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F09',
  'Resize and container responsiveness',
  'Responds to its container size with a shared observer, redrawing only when size actually changes, and adapts labels and detail to the available space. Hidden containers do no work.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { resizeMode: 'fit', minWidth: 80 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { resizeMode: 'fit', minWidth: 80 });
await s.updateComplete;`,
  },
);
