import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F10',
  'Reduced motion',
  'Turns off animations and transitions when the user prefers reduced motion, keeping changes instant and clear, and avoids flashing. A manual override exists.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { motion: 'reduce' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { motion: 'reduce' });
await s.updateComplete;`,
  },
);
