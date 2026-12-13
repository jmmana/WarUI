import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F07',
  'Rich text and markdown',
  'Edits formatted text with a compact toolbar, shortcuts and markdown input, and shows safe rendered content in the display state, with sanitising of pasted content. The editor loads on demand.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'richtext', value: '<b>Hi</b>' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        s.setDraft(
          '<b>Hi</b><script>boom()</script><img src="x" onerror="boom()">',
        );
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'richtext', value: '<b>Hi</b>' });
s.startEdit();
await s.updateComplete;
s.setDraft('<b>Hi</b><script>boom()</script><img src="x" onerror="boom()">');
await s.save();`,
  },
);
