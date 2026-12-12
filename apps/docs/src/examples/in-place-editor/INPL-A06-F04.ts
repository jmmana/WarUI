import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F04',
  'Lists and repeated items',
  'Supports editing items in lists, such as to-do titles, with add, remove and reorder, and keeps focus in a predictable place after each action. New items can start in edit mode.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'list', value: ['a'], maxItems: 3 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.addItem('b');
        s.addItem('c');
        const full = s.addItem('d');
        s.removeItem(0);
        await s.updateComplete;
        void full;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'list', value: ['a'], maxItems: 3 });
s.addItem('b');
s.addItem('c');
const full = s.addItem('d');
s.removeItem(0);
await s.updateComplete;`,
  },
);
