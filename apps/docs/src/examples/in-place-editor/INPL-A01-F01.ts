import {
  warInPlaceEditorExample,
  display,
  field,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F01',
  'Click to edit',
  'Turns a displayed value into an editor when it is clicked, keeping size and position stable so the page does not jump, and focuses the field with the text ready to change. It is the default trigger.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        let started = 0;
        s.addEventListener('war-editstart', () => started++);
        display(s).click();
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
let started = 0;
s.addEventListener('war-editstart', () => started++);
display(s).click();
await s.updateComplete;`,
  },
);
