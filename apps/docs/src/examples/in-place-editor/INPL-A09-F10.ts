import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F10',
  'Locale-aware sorting and labels',
  'Sorts and groups text by locale rules, including accents and alphabets, and shortens long labels with locale-aware abbreviations. The locale can be set per WarInPlaceEditor.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        locale: 'de',
        type: 'number',
        value: 1500000,
        abbreviate: true,
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const sorted = s.sortLabels(['b', 'ä', 'a']);
        s.locale = 'en';
        void sorted;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { locale: 'de', type: 'number', value: 1500000, abbreviate: true });
const sorted = s.sortLabels(['b', 'ä', 'a']);
s.locale = 'en';`,
  },
);
