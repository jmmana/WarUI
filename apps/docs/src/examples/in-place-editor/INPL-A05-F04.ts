import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F04',
  'Email and phone',
  'Edits email addresses and phone numbers with format validation, input masks and region-aware formatting, and displays them as actionable links. Verification state can be shown.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'email', value: '' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'nope');
        const bad = await s.save();
        const message = s.currentErrors[0];
        await typeInto(s, 'ada@example.com');
        await s.save();
        void bad;
        void message;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'email', value: '' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'nope');
const bad = await s.save();
const message = s.currentErrors[0];
await typeInto(s, 'ada@example.com');
await s.save();`,
  },
);
