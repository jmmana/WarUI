import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F05',
  'Form integration',
  'Takes part in native forms with a name and value, shows the committed value in submissions, supports reset, and reports validity and dirty states. It works with form libraries.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { name: 'username', required: true, value: 'ada' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const data = new FormData();
        s.appendTo(data);
        const valid = s.checkValidity();
        s.value = '';
        const invalid = s.checkValidity();
        void valid;
        void invalid;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { name: 'username', required: true, value: 'ada' });
const data = new FormData();
s.appendTo(data);
const valid = s.checkValidity();
s.value = '';
const invalid = s.checkValidity();`,
  },
);
