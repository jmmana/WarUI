import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F03',
  'Incremental updates and animation',
  'Applies data changes incrementally, reusing existing elements and animating only what changed, with a switch to turn animation off, so frequent updates stay cheap. Updates can be paused.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const before = s.getDiagnostics().renders;
        for (let index = 0; index < 50; index++) s.value = `Name ${index}`;
        await s.updateComplete;
        const used = s.getDiagnostics().renders - before;
        void used;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
await s.updateComplete;
const before = s.getDiagnostics().renders;
for (let index = 0; index < 50; index++) s.value = \`Name \${index}\`;
await s.updateComplete;
const used = s.getDiagnostics().renders - before;`,
  },
);
