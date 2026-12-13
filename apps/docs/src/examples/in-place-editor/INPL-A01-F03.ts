import {
  warInPlaceEditorExample,
  display,
  field,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F03',
  'Controlled editing state',
  'Supports an editing state owned by the host, with a request to change it, as well as an internal state with a default, so pages can force edit or view mode. Rejected changes leave the state unchanged.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.editing = true;
        await s.updateComplete;
        const open = Boolean(field(s));
        s.editing = false;
        await s.updateComplete;
        void open;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.editing = true;
await s.updateComplete;
const open = Boolean(field(s));
s.editing = false;
await s.updateComplete;`,
  },
);
