import {
  warInPlaceEditorExample,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F06',
  'Forms and state integration',
  'Offers recipes for form libraries and state stores in each framework, covering values, dirty state, resets and external updates, without glue code. Updates from outside never fight with user input.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const seen: unknown[] = [];
        const other = await peer(s, {
          registerForm: (editor: unknown) => seen.push(editor),
        });
        void other;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const seen: unknown[] = [];
const other = await peer(s, { registerForm: (editor: unknown) => seen.push(editor) });`,
  },
);
