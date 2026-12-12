import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F07',
  'Key-value and object editing',
  'Edits a small set of key-value pairs or a simple object with add, remove and rename of keys, validation of duplicates and a compact display. Values can have types.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'keyvalue', value: { a: '1' } });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'a=1\nb=2');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'keyvalue', value: { a: '1' } });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'a=1\\nb=2');
await s.save();`,
  },
);
