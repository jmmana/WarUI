import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F02',
  'React integration',
  'Provides a React wrapper with props, refs, controlled and uncontrolled modes and event props in the usual style, with types included. It works in strict and concurrent rendering.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        let state = 'Ada';
        const onChange = (event: Event) => {
          state = (event as CustomEvent<{ value: string }>).detail.value;
        };
        s.addEventListener('war-change', onChange);
        s.value = state;
        await inPlaceEditorInteract(s, 'Grace');
        s.value = state;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
let state = 'Ada';
const onChange = (event: Event) => { state = (event as CustomEvent<{ value: string }>).detail.value; };
s.addEventListener('war-change', onChange);
s.value = state;
await inPlaceEditorInteract(s, 'Grace');
s.value = state;`,
  },
);
