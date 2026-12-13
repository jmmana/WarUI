import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F09',
  'Currency and unit localisation',
  "Shows currencies, measurement units and percentages in the locale's form, with a way to set the currency or unit explicitly for the text and the editing state, and supports unit conversion hints. Symbols follow locale placement.",
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'number',
        value: 1500,
        currency: 'EUR',
        locale: 'de',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const money = s.displayValue;
        s.currency = '';
        s.unit = 'kilometer';
        s.unitSystem = 'imperial';
        s.value = 10;
        void money;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 1500, currency: 'EUR', locale: 'de' });
const money = s.displayValue;
s.currency = '';
s.unit = 'kilometer';
s.unitSystem = 'imperial';
s.value = 10;`,
  },
);
