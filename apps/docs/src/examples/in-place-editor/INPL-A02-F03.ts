import {
  warInPlaceEditorExample,
  settle,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F03',
  'Number and currency',
  'Edits numbers with minimum, maximum, step, decimals and currency or unit formatting by locale, shows the formatted value in the display state and the raw one while editing. Invalid input is explained.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'number',
        value: 1234.5,
        min: 0,
        max: 5000,
        currency: 'USD',
        locale: 'en',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '-5');
        const first = await s.save();
        const errors = s.currentErrors.length;
        await typeInto(s, '42');
        await s.save();
        await settle(s);
        void first;
        void errors;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 1234.5, min: 0, max: 5000, currency: 'USD', locale: 'en' });
s.startEdit();
await s.updateComplete;
await typeInto(s, '-5');
const first = await s.save();
const errors = s.currentErrors.length;
await typeInto(s, '42');
await s.save();
await settle(s);`,
  },
);
