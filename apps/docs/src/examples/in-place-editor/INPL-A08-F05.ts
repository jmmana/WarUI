import {
  warInPlaceEditorExample,
  display,
  field,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A08-F05',
  'Exposed parts',
  'Exposes the main pieces of the WarInPlaceEditor, such as the display text, the editor, the save and cancel buttons and the message, as named parts that the page can style from outside without touching internals. The part list is stable and documented.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { showButtons: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const parts = [display(s).getAttribute('part')];
        s.startEdit();
        await s.updateComplete;
        parts.push(field(s).getAttribute('part'));
        for (const name of ['buttons', 'save', 'cancel'])
          parts.push(
            s.shadowRoot
              ?.querySelector(`[part=${name}]`)
              ?.getAttribute('part') ?? null,
          );
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { showButtons: true });
const parts = [(display(s).getAttribute('part'))];
s.startEdit();
await s.updateComplete;
parts.push(field(s).getAttribute('part'));
for (const name of ['buttons', 'save', 'cancel'])
  parts.push(s.shadowRoot?.querySelector(\`[part=\${name}]\`)?.getAttribute('part') ?? null);`,
  },
);
