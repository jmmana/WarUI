import {
  warInPlaceEditorExample,
  field,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F08',
  'Input filtering and masking',
  'Blocks or cleans characters while typing, such as digits only, and applies masks for phone numbers or codes, with paste cleaning and a hint of the format. The stored value can be unmasked.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        mask: '(###) ###-####',
        unmaskValue: true,
        allowedChars: '0-9 ()-',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '55a51234567');
        const shown = field(s).value;
        await s.save();
        void shown;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { mask: '(###) ###-####', unmaskValue: true, allowedChars: '0-9 ()-' });
s.startEdit();
await s.updateComplete;
await typeInto(s, '55a51234567');
const shown = field(s).value;
await s.save();`,
  },
);
