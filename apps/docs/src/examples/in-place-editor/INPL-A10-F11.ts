import {
  warInPlaceEditorExample,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F11',
  'Lazy loading and bundlers',
  'Loads only what is used, with per-feature modules, tree-shaking and support for all common bundlers and for a CDN, so a basic instance adds little to a page. The size is shown in the example.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        loadFeature: () => Promise.resolve(() => 'Spell check ready'),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const text = await s.useFeature();
        await s.updateComplete;
        void text;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { loadFeature: () => Promise.resolve(() => 'Spell check ready') });
const text = await s.useFeature();
await s.updateComplete;`,
  },
);
