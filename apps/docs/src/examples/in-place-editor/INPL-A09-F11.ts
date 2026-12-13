import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F11',
  'Pseudo-locale and layout testing',
  'Offers a test locale that lengthens text, mirrors layout and marks untranslated strings, so teams find clipping and hard-coded text before real translations exist. It can be toggled in the example.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { pseudoLocale: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const pseudo = s.msg('save');
        void pseudo;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { pseudoLocale: true });
const pseudo = s.msg('save');`,
  },
);
