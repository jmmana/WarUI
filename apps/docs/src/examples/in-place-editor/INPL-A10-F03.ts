import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F03',
  'Angular integration',
  'Provides a standalone Angular component with inputs, outputs, signals, templates for custom content and change detection that works with and without zones. Form control support is included where the component holds a value.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const model = { name: 'Ada' };
        s.value = model.name;
        s.addEventListener('war-change', (event) => {
          model.name = (event as CustomEvent<{ value: string }>).detail.value;
        });
        await inPlaceEditorInteract(s, 'Grace');
        model.name = 'Alan';
        s.value = model.name;
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const model = { name: 'Ada' };
s.value = model.name;
s.addEventListener('war-change', (event) => { model.name = (event as CustomEvent<{ value: string }>).detail.value; });
await inPlaceEditorInteract(s, 'Grace');
model.name = 'Alan';
s.value = model.name;
await s.updateComplete;`,
  },
);
