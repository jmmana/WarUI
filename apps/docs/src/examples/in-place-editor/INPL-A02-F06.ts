import {
  warInPlaceEditorExample,
  settle,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F06',
  'Checkbox, switch and rating',
  'Edits booleans and small scales with checkboxes, switches and stars that save instantly or on confirm, and display the state as text or icon. They respond to a single click.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'rating', value: 2 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        (
          s.shadowRoot?.querySelectorAll('[role=radio]')[3] as HTMLElement
        ).click();
        await settle(s);
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'rating', value: 2 });
s.startEdit();
await s.updateComplete;
(s.shadowRoot?.querySelectorAll('[role=radio]')[3] as HTMLElement).click();
await settle(s);
await s.save();`,
  },
);
