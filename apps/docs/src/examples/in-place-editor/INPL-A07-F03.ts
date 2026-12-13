import {
  warInPlaceEditorExample,
  display,
  field,
  settle,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F03',
  'Focus management',
  'Keeps focus predictable when the WarInPlaceEditor gains focus, changes editable values or opens popups, and never leaves it on a removed element. Focus rings are always visible.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await settle(s);
        const inField = s.shadowRoot?.activeElement === field(s);
        s.cancel();
        await settle(s);
        const back = s.shadowRoot?.activeElement === display(s);
        void inField;
        void back;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await settle(s);
const inField = s.shadowRoot?.activeElement === field(s);
s.cancel();
await settle(s);
const back = s.shadowRoot?.activeElement === display(s);`,
  },
);
