import {
  warInPlaceEditorExample,
  settle,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F06',
  'Confirmation before save',
  'Asks for confirmation before saving changes that matter, such as renaming a unique key, with a message and a choice, configurable per field and per value. Confirmation is skipped when unchanged.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { confirm: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const first = await s.save();
        const asked = shadowText(s).includes('Save this change?');
        (
          s.shadowRoot?.querySelector(
            '[part=confirm] button',
          ) as HTMLButtonElement
        ).click();
        await settle(s);
        void first;
        void asked;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { confirm: true });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const first = await s.save();
const asked = shadowText(s).includes('Save this change?');
(s.shadowRoot?.querySelector('[part=confirm] button') as HTMLButtonElement).click();
await settle(s);`,
  },
);
