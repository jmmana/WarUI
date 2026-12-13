import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F03',
  'Locale number formatting',
  'Formats every number shown, including values, percentages, counts and axes, by locale with grouping, decimal marks, compact notation and units, using platform data. The locale can differ from the page language.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'number', value: 1234567.891, locale: 'de' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 1234567.891, locale: 'de' });
await s.updateComplete;`,
  },
);
