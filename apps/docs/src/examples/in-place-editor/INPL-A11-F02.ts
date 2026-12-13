import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F02',
  'Large data sets',
  'Handles very large text and the editing state by aggregating, sampling or windowing, keeping interaction and accessibility correct and showing what is hidden. The method can be chosen.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'tags',
        value: Array.from({ length: 500 }, (_, index) => `tag${index}`),
        maxTags: 500,
        renderBudget: 2000,
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const full = s.addTag('one more');
        const report = s.getDiagnostics();
        void full;
        void report;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'tags', value: Array.from({ length: 500 }, (_, index) => \`tag\${index}\`), maxTags: 500, renderBudget: 2000 });
s.startEdit();
await s.updateComplete;
const full = s.addTag('one more');
const report = s.getDiagnostics();`,
  },
);
