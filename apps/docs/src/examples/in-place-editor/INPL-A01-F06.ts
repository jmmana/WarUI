import {
  warInPlaceEditorExample,
  press,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F06',
  'Keyboard save and cancel',
  'Saves on Enter and cancels on Escape by default, with Ctrl or Command with Enter for multi-line editors, and a way to remap keys, always returning focus to the display state. The keys are shown in help.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await press(s, 'Enter');
        const saved = s.value;
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Other');
        await press(s, 'Escape');
        void saved;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await press(s, 'Enter');
const saved = s.value;
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Other');
await press(s, 'Escape');`,
  },
);
