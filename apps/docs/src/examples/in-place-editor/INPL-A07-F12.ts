import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F12',
  'Descriptions of change over time',
  'Summarises what changed since the last update in words, such as which editable value changed and by how much, for users who cannot see the transition. The summary can be requested on demand.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        s.cancel();
        await s.updateComplete;
        const summary = s.describeChanges();
        void summary;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await s.updateComplete;
s.cancel();
await s.updateComplete;
const summary = s.describeChanges();`,
  },
);
