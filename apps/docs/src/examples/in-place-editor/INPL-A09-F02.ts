import {
  warInPlaceEditorExample,
  display,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F02',
  'Translatable strings',
  'Makes every built-in text, including labels, messages, tooltips and announcements, replaceable through a message catalog with plurals and placeholders. Defaults come for common languages.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        value: '',
        messages: { empty: 'Haga clic para editar', save: 'Guardar' },
        showButtons: true,
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const label = display(s).getAttribute('aria-label');
        s.setMessages({ cancel: 'Cancelar' });
        s.startEdit();
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { value: '', messages: { empty: 'Haga clic para editar', save: 'Guardar' }, showButtons: true });
const label = display(s).getAttribute('aria-label');
s.setMessages({ cancel: 'Cancelar' });
s.startEdit();
await s.updateComplete;`,
  },
);
