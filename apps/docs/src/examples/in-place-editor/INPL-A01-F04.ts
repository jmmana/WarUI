import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F04',
  'Edit-mode enter and exit animation',
  "Animates the change between display and editor with a short fade or resize, a switch to turn it off, and no layout jump. Motion respects the user's preference.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { animation: 'fade', duration: 200 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { animation: 'fade', duration: 200 });
s.startEdit();
await s.updateComplete;`,
  },
);
