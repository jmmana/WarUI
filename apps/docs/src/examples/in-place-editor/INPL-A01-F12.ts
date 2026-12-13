import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F12',
  'Programmatic API for lifecycle',
  'Offers methods to start, save, cancel and focus the editor, and events for each stage with the old and new value and the reason, so pages can react. Methods are safe before mount.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const reasons: string[] = [];
        s.addEventListener('war-editend', (event) =>
          reasons.push(
            (event as CustomEvent<{ reason: string }>).detail.reason,
          ),
        );
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        s.startEdit();
        await s.updateComplete;
        s.cancel();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const reasons: string[] = [];
s.addEventListener('war-editend', (event) =>
  reasons.push((event as CustomEvent<{ reason: string }>).detail.reason),
);
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();
s.startEdit();
await s.updateComplete;
s.cancel();`,
  },
);
