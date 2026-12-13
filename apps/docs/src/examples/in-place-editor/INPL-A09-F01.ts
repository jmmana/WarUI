import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F01',
  'Right-to-left mirroring',
  'Mirrors layout, icons, direction of progress and keyboard behaviour in right-to-left languages, so the editor, buttons and caret direction follow the language. Direction comes from the page or a property.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.parentElement?.setAttribute('dir', 'rtl');
        s.requestUpdate();
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.parentElement?.setAttribute('dir', 'rtl');
s.requestUpdate();
await s.updateComplete;`,
  },
);
