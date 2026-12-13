import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F10',
  'Colour, file and image editors',
  'Edits colours with a picker and swatches, and files or images with a small drop area and preview, showing the result in the display state. Heavy parts load on demand.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'color', value: `#${(0x112233).toString(16)}` });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const next = `#${(0x445566).toString(16)}`;
        await typeInto(s, next);
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'color', value: \`#\${(0x112233).toString(16)}\` });
s.startEdit();
await s.updateComplete;
const next = \`#\${(0x445566).toString(16)}\`;
await typeInto(s, next);
await s.save();`,
  },
);
