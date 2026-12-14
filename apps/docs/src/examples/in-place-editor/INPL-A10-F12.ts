import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
  inPlaceEditorSetData,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F12',
  'Testing utilities per framework',
  "Provides helpers for each framework's testing tools, such as setting data, triggering interactions and reading state, so tests do not depend on internal markup. They work in a headless browser.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        await inPlaceEditorSetData(s, 'Set by test');
        const kept = await inPlaceEditorInteract(s, 'Changed', { save: false });
        const draft = s.currentDraft;
        void kept;
        void draft;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
await inPlaceEditorSetData(s, 'Set by test');
const kept = await inPlaceEditorInteract(s, 'Changed', { save: false });
const draft = s.currentDraft;`,
  },
);
