import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F06',
  'Preventing invalid commits',
  'Blocks saving while the value is invalid or pending, keeps the editor open with focus on the problem, and offers a cancel that always works. The save button reflects validity.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { required: true, blockInvalid: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '');
        const kept = await s.save();
        const stillEditing = s.editing;
        s.blockInvalid = false;
        const forced = await s.save();
        void kept;
        void stillEditing;
        void forced;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { required: true, blockInvalid: true });
s.startEdit();
await s.updateComplete;
await typeInto(s, '');
const kept = await s.save();
const stillEditing = s.editing;
s.blockInvalid = false;
const forced = await s.save();`,
  },
);
