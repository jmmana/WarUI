import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F07',
  'Pointer-free alternatives',
  'Provides a keyboard or button alternative for every pointer-only action, such as drag, hover or long press, with spoken steps for multi-step actions. Nothing requires precise pointing.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        let starts = 0;
        s.addEventListener('war-editstart', () => starts++);
        for (const key of ['Enter', ' ', 'F2']) {
          display(s).dispatchEvent(
            new KeyboardEvent('keydown', { key, bubbles: true }),
          );
          await s.updateComplete;
          s.cancel();
          await s.updateComplete;
        }
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
let starts = 0;
s.addEventListener('war-editstart', () => starts++);
for (const key of ['Enter', ' ', 'F2']) {
  display(s).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await s.updateComplete;
  s.cancel();
  await s.updateComplete;
}`,
  },
);
