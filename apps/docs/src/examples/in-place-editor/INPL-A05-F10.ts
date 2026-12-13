import {
  warInPlaceEditorExample,
  field,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F10',
  'Duration and time values',
  'Edits durations and times with typed shortcuts such as 1h30, steppers and clear display, with ranges and limits, and handles time zones when relevant. Parsing is forgiving.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'duration', value: 5400 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const shown = s.displayValue;
        s.startEdit();
        await s.updateComplete;
        const draft = field(s).value;
        await typeInto(s, 'abc');
        const bad = await s.save();
        await typeInto(s, '2h');
        await s.save();
        void shown;
        void draft;
        void bad;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'duration', value: 5400 });
const shown = s.displayValue;
s.startEdit();
await s.updateComplete;
const draft = field(s).value;
await typeInto(s, 'abc');
const bad = await s.save();
await typeInto(s, '2h');
await s.save();`,
  },
);
