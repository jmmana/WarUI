import {
  warInPlaceEditorExample,
  leave,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F05',
  'Blur and outside-click behaviour',
  'Decides what happens when focus leaves the editor: save, cancel, ask or stay open, and what counts as outside, such as clicks inside a popup that belongs to the editor. The rule is a single property.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await leave(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await leave(s);`,
  },
);
