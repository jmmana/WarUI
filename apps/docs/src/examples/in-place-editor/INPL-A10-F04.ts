import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F04',
  'Vue integration',
  'Provides a Vue component with v-model where it holds a value, slots for custom content, emitted events and support for both options and composition styles, with types included. Updates never loop.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const ref = { value: 'Ada' };
        s.addEventListener('war-change', (event) => {
          ref.value = (event as CustomEvent<{ value: string }>).detail.value;
        });
        s.value = ref.value;
        await inPlaceEditorInteract(s, 'Grace');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const ref = { value: 'Ada' };
s.addEventListener('war-change', (event) => { ref.value = (event as CustomEvent<{ value: string }>).detail.value; });
s.value = ref.value;
await inPlaceEditorInteract(s, 'Grace');`,
  },
);
