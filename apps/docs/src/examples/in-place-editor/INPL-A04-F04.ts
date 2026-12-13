import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F04',
  'Validation timing',
  'Chooses when validation runs, while typing, on blur or on save, with a rule for when messages appear and disappear, so users are not scolded too early. Messages clear as soon as the value is valid.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { validateOn: 'input', required: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { validateOn: 'input', required: true });
s.startEdit();
await s.updateComplete;
await typeInto(s, '');`,
  },
);
