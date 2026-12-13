import {
  warInPlaceEditorExample,
  press,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F02',
  'Multi-line text',
  'Edits longer text with an auto-growing textarea, rows limits and a rule that Enter adds a line while a modifier saves, and shows line breaks in the display form. Resizing is optional.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'textarea',
        rows: 2,
        autosize: true,
        value: 'a',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'a\nb\nc\nd');
        await press(s, 'Enter');
        const open = s.editing;
        await press(s, 'Enter', { ctrlKey: true });
        void open;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'textarea', rows: 2, autosize: true, value: 'a' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'a\\nb\\nc\\nd');
await press(s, 'Enter');
const open = s.editing;
await press(s, 'Enter', { ctrlKey: true });`,
  },
);
