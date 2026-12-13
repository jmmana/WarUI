import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F01',
  'Single-line text',
  'Edits short text with a plain input, with placeholder, maximum length, character count and trimming rules. It is the default editor.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'text', maxLength: 5, trim: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '  ab  ');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'text', maxLength: 5, trim: true });
s.startEdit();
await s.updateComplete;
await typeInto(s, '  ab  ');
await s.save();`,
  },
);
