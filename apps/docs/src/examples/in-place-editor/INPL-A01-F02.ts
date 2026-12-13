import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F02',
  'Alternative triggers',
  'Starts editing by double-click, focus, Enter, F2, a pencil button or a long-press, as chosen by the host, with the same behaviour for all. Several triggers can be combined.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { trigger: 'dblclick' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        display(s).click();
        await s.updateComplete;
        const single = s.editing;
        display(s).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        await s.updateComplete;
        void single;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { trigger: 'dblclick' });
display(s).click();
await s.updateComplete;
const single = s.editing;
display(s).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
await s.updateComplete;`,
  },
);
