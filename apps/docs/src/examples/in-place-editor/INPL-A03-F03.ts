import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F03',
  'Optimistic updates and rollback',
  'Shows the new value immediately while saving and rolls back with a message if the save fails, with an option to wait for confirmation instead. The pending state is marked.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        optimistic: true,
        saveHandler: async () => {
          await new Promise((done) => setTimeout(done, 10));
          throw new Error('nope');
        },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const pending = s.save();
        await settle(s);
        const during = s.value;
        await pending;
        await settle(s);
        void during;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { optimistic: true, saveHandler: async () => { await new Promise((done) => setTimeout(done, 10)); throw new Error('nope'); } });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const pending = s.save();
await settle(s);
const during = s.value;
await pending;
await settle(s);`,
  },
);
