import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F08',
  'List of values',
  'Edits an ordered list of simple values, such as phone numbers, with add, remove, reorder and a compact display that shows the first items and a count. Limits apply.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'list', value: ['x'], maxItems: 2 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        s.addTag('y');
        const over = s.addTag('z');
        s.removeTag(0);
        await s.save();
        void over;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'list', value: ['x'], maxItems: 2 });
s.startEdit();
await s.updateComplete;
s.addTag('y');
const over = s.addTag('z');
s.removeTag(0);
await s.save();`,
  },
);
