import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F12',
  'Error recovery and reset',
  'Lets users retry, reset to the last saved value or clear after an error, with a clear indication of what was last saved and the ability to copy their unsaved text. No work is lost.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'draft');
        s.reset();
        await s.updateComplete;
        const back = s.currentDraft;
        await typeInto(s, 'Grace');
        s.saveHandler = () => Promise.reject(new Error('down'));
        await s.save();
        const failed = s.errorMessage;
        s.saveHandler = () => Promise.resolve('Grace');
        s.retry();
        await settle(s);
        void back;
        void failed;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await s.updateComplete;
await typeInto(s, 'draft');
s.reset();
await s.updateComplete;
const back = s.currentDraft;
await typeInto(s, 'Grace');
s.saveHandler = () => Promise.reject(new Error('down'));
await s.save();
const failed = s.errorMessage;
s.saveHandler = () => Promise.resolve('Grace');
s.retry();
await settle(s);`,
  },
);
