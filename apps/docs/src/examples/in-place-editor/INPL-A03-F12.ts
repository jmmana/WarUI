import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F12',
  'Save result mapping and normalisation',
  "Uses the server's response to update the value, for example when the server trims, formats or rejects parts, and shows the final saved form. The mapping function is configurable.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        saveHandler: () => Promise.resolve({ name: '  Grace  ', id: 7 }),
        mapResponse: (response: unknown) =>
          (response as { name: string }).name.trim(),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { saveHandler: () => Promise.resolve({ name: '  Grace  ', id: 7 }), mapResponse: (response: unknown) => (response as { name: string }).name.trim() });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();`,
  },
);
