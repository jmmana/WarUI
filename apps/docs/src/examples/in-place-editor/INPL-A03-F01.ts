import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F01',
  'Save and cancel buttons',
  'Shows optional save and cancel buttons next to the editor, with icons or text, positions and keyboard equivalents, and disables save when nothing changed or the value is invalid. Buttons are optional.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        showButtons: true,
        saveLabel: 'Apply',
        cancelLabel: 'Discard',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const buttons = [
          ...(s.shadowRoot?.querySelectorAll('[part=buttons] button') ?? []),
        ] as HTMLButtonElement[];
        const label = buttons[0]?.textContent?.trim();
        buttons[0]?.click();
        await settle(s);
        void label;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { showButtons: true, saveLabel: 'Apply', cancelLabel: 'Discard' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const buttons = [...(s.shadowRoot?.querySelectorAll('[part=buttons] button') ?? [])] as HTMLButtonElement[];
const label = buttons[0]?.textContent?.trim();
buttons[0]?.click();
await settle(s);`,
  },
);
