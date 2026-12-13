import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F01',
  'Plain JavaScript usage',
  'Works as a standard custom element with properties, attributes, events and methods, loaded from a script or module without a build step, and supports several instances on a page. Data can be set as a property or as markup.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const seen: unknown[] = [];
        s.addEventListener('war-change', (event) =>
          seen.push((event as CustomEvent<{ value: unknown }>).detail.value),
        );
        await inPlaceEditorInteract(s, 'Grace');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const seen: unknown[] = [];
s.addEventListener('war-change', (event) => seen.push((event as CustomEvent<{ value: unknown }>).detail.value));
await inPlaceEditorInteract(s, 'Grace');`,
  },
);
