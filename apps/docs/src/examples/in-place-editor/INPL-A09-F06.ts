import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F06',
  'Numbering systems and digits',
  'Displays numbers in the numbering system of the locale, such as Arabic-Indic or Devanagari digits, while data and events stay plain numbers. Mixed digits are normalised in inputs.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'number',
        value: 123,
        locale: 'en',
        numberingSystem: 'arab',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 123, locale: 'en', numberingSystem: 'arab' });
await s.updateComplete;`,
  },
);
