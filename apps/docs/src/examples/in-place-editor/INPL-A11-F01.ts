import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F01',
  'Rendering cost and frame budget',
  'Keeps the WarInPlaceEditor within a documented frame budget during updates and interaction by batching work and avoiding layout thrashing, and shows timing in the example. Work yields to input.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { renderBudget: 1000 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const report = s.getDiagnostics();
        void report;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { renderBudget: 1000 });
await s.updateComplete;
const report = s.getDiagnostics();`,
  },
);
