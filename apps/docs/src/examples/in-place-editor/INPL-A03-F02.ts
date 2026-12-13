import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F02',
  'Asynchronous save',
  "Saves through a host function that returns a result, with a saving state, blocked input and a clear outcome, and cancels on unmount. Errors keep the editor open with the user's text.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        saveHandler: async (value: unknown) => {
          await new Promise((done) => setTimeout(done, 10));
          return value;
        },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const pending = s.save();
        await settle(s);
        const during = s.saving;
        await pending;
        const after = s.value;
        s.saveHandler = () => Promise.reject(new Error('Server said no'));
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Other');
        await s.save();
        void during;
        void after;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { saveHandler: async (value: unknown) => { await new Promise((done) => setTimeout(done, 10)); return value; } });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const pending = s.save();
await settle(s);
const during = s.saving;
await pending;
const after = s.value;
s.saveHandler = () => Promise.reject(new Error('Server said no'));
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Other');
await s.save();`,
  },
);
