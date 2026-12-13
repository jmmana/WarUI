import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F04',
  'Dates, times and calendars',
  "Formats dates and times, with relative and absolute forms, in the user's locale and time zone, and supports non-Gregorian calendars where the text and the editing state contains dates. Week starts follow the region.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'date',
        value: '2026-12-12',
        locale: 'en',
        dateFormat: { dateStyle: 'long' },
        timeZone: 'UTC',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'date', value: '2026-12-12', locale: 'en', dateFormat: { dateStyle: 'long' }, timeZone: 'UTC' });
await s.updateComplete;`,
  },
);
