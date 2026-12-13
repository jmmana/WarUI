import {
  warInPlaceEditorExample,
  settle,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F06',
  'Lazy loading of features',
  'Loads rarely used features, such as export, zoom and editors, only when first needed, and shows a placeholder meanwhile, so the base component stays small. Loading failures fall back to a simple state.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        loadFeature: () => Promise.reject(new Error('chunk missing')),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.useFeature();
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { loadFeature: () => Promise.reject(new Error('chunk missing')) });
await s.useFeature();
await settle(s);`,
  },
);
