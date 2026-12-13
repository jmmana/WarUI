import {
  warInPlaceEditorExample,
  settle,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F04',
  'Date, time and range',
  "Edits dates, times and ranges with a picker or typed entry, with the format in the display state and constraints such as minimum date, using the locale's calendar. The picker is optional.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'date', value: '2026-12-12' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '2027-01-15');
        await s.save();
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'date', value: '2026-12-12' });
s.startEdit();
await s.updateComplete;
await typeInto(s, '2027-01-15');
await s.save();
await settle(s);`,
  },
);
