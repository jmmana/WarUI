import {
  warInPlaceEditorExample,
  field,
  settle,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F07',
  'Focus and selection on start',
  'Chooses where the caret goes when editing starts: select all, place at the end, at the click position or at the start, and preserves the scroll position. The choice suits text or numbers.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { selectOnStart: 'end', value: 'hello' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { selectOnStart: 'end', value: 'hello' });
s.startEdit();
await settle(s);`,
  },
);
