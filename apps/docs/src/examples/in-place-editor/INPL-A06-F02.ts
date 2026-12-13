import {
  warInPlaceEditorExample,
  field,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F02',
  'Inline sizing and layout stability',
  'Keeps the editor the same width and height as the displayed text, or grows it sensibly, so the page does not move while editing, with minimum and maximum widths. Fonts and spacing match.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { inherit: true, autoWidth: true, minWidth: 120 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'abcdefghij');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { inherit: true, autoWidth: true, minWidth: 120 });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'abcdefghij');`,
  },
);
