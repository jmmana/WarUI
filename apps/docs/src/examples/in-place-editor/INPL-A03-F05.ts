import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F05',
  'Undo and redo',
  'Offers undo and redo for edits made in the field with the usual keys, and an undo after saving for a short time, which restores the old value through the same save path. History is limited.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        s.undo();
        await s.updateComplete;
        const afterUndo = s.value;
        const canRedo = s.canRedo;
        s.redo();
        void afterUndo;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();
s.undo();
await s.updateComplete;
const afterUndo = s.value;
const canRedo = s.canRedo;
s.redo();`,
  },
);
