import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F08',
  'Tags and token input',
  'Edits lists of tags with suggestions, create-on-enter, removal by key and drag ordering, showing chips in the display form. Duplicates and limits are handled.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'tags', value: ['a'], maxTags: 3 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        s.addTag('b');
        const duplicate = s.addTag('b');
        s.addTag('c');
        const over = s.addTag('d');
        await s.save();
        void duplicate;
        void over;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'tags', value: ['a'], maxTags: 3 });
s.startEdit();
await s.updateComplete;
s.addTag('b');
const duplicate = s.addTag('b');
s.addTag('c');
const over = s.addTag('d');
await s.save();`,
  },
);
