import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F12',
  'Inline editing with live preview',
  'Shows how the result will look while the user edits, such as a formatted title or a rendered markdown preview beside the field, with a toggle. The preview never changes the value.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        preview: true,
        previewTemplate: (draft: unknown) =>
          typeof draft === 'string' ? draft.toUpperCase() : '',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'grace');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { preview: true, previewTemplate: (draft: unknown) => (typeof draft === 'string' ? draft.toUpperCase() : '') });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'grace');`,
  },
);
