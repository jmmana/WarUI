import {
  warInPlaceEditorExample,
  peer,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F07',
  'Draft preservation',
  "Keeps the user's unsaved text if the editor closes by accident or the page reloads, offering to restore it next time, stored locally under a key and cleared on save. Storage is controlled by the host.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { draftKey: 'in-place-editor-draft' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Half typed');
        const other = await peer(s, {
          draftKey: 'in-place-editor-draft',
          label: 'Copy',
        });
        other.startEdit();
        await other.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { draftKey: 'in-place-editor-draft' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Half typed');
const other = await peer(s, { draftKey: 'in-place-editor-draft', label: 'Copy' });
other.startEdit();
await other.updateComplete;`,
  },
);
