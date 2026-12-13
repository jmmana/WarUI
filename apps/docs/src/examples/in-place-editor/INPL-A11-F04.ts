import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F04',
  'Memory and cleanup',
  'Releases listeners, timers, observers, workers and caches when the element is removed, and survives being moved or re-attached with no leaks over thousands of cycles. A leak check is part of the tests.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { autoSave: true, autoSaveDelay: 1000 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        const scheduled = s.pendingTimers;
        s.destroy();
        const after = s.pendingTimers;
        void scheduled;
        void after;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { autoSave: true, autoSaveDelay: 1000 });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
const scheduled = s.pendingTimers;
s.destroy();
const after = s.pendingTimers;`,
  },
);
