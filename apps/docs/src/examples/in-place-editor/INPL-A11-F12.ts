import {
  warInPlaceEditorExample,
  Editor,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F12',
  'Visual regression and diagnostics',
  'Ships a gallery of reference states for screenshot and accessibility checks and an optional local diagnostics panel with timings and warnings that never sends anything anywhere and is off in production. Failing seeds can be replayed.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const seen: string[] = [];
        for (const name of Editor().referenceStates) {
          s.applyReferenceState(name);
          await s.updateComplete;
          seen.push(s.getAttribute('data-state') ?? '');
        }
        const report = Object.keys(s.getDiagnostics()).sort();
        void report;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const seen: string[] = [];
for (const name of Editor().referenceStates) {
  s.applyReferenceState(name);
  await s.updateComplete;
  seen.push(s.getAttribute('data-state') ?? '');
}
const report = Object.keys(s.getDiagnostics()).sort();`,
  },
);
