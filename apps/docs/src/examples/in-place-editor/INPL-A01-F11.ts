import {
  warInPlaceEditorExample,
  Editor,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F11',
  'Edit-all and view-all modes',
  'Lets a form or a page switch many editors into edit mode together, with save all and cancel all buttons, so teams can use the same fields for quick edits and full edits. Individual states remain in sync.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const other = await peer(s, { value: 'Grace' });
        Editor().editAll([s, other]);
        await s.updateComplete;
        const both = s.editing && other.editing;
        Editor().cancelAll([s, other]);
        await s.updateComplete;
        void both;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const other = await peer(s, { value: 'Grace' });
Editor().editAll([s, other]);
await s.updateComplete;
const both = s.editing && other.editing;
Editor().cancelAll([s, other]);
await s.updateComplete;`,
  },
);
