import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F11',
  'Custom editor component',
  'Lets teams provide their own editing component for any value type, with a small contract for value, change, commit and cancel, and keeps lifecycle and validation. The display template can be custom too.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'custom' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const input = document.createElement('input');
        input.slot = 'editor';
        s.append(input);
        s.startEdit();
        await s.updateComplete;
        s.setDraft('from slot');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'custom' });
const input = document.createElement('input');
input.slot = 'editor';
s.append(input);
s.startEdit();
await s.updateComplete;
s.setDraft('from slot');
await s.save();`,
  },
);
