import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F10',
  'Debounced auto-save',
  'Saves automatically after the user stops typing, with a delay, a saving indicator and a final save on blur, so edits are never lost. Auto-save can be turned off.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { autoSave: true, autoSaveDelay: 10 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Auto');
        await new Promise((done) => setTimeout(done, 40));
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { autoSave: true, autoSaveDelay: 10 });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Auto');
await new Promise((done) => setTimeout(done, 40));
await settle(s);`,
  },
);
