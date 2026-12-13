import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F02',
  'Keyboard map',
  'Defines every key the WarInPlaceEditor responds to, so every action, such as to start editing, can be done without a pointer, and publishes the list for help screens. No key is taken from the browser without a documented reason.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { showKeymap: true, keymap: { F2: 'Rename' } });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const keys = s.keys;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { showKeymap: true, keymap: { F2: 'Rename' } });
await s.updateComplete;
const keys = s.keys;`,
  },
);
