import {
  warInPlaceEditorExample,
  settle,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F09',
  'Success and error feedback',
  'Shows quiet feedback after saving, such as a check mark or a brief highlight, and a clear error with retry on failure, with the message close to the field. Feedback fades and respects reduced motion.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { successFeedback: 'text' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { successFeedback: 'text' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();
await settle(s);`,
  },
);
