import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F23',
  'Form integration and validation',
  'Exposes name, required, validity (valueMissing/rangeUnderflow/rangeOverflow), serializeSelection(), and resetForm().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.name = 'months';
      s.required = true;
      s.minSelections = 2;
      await s.updateComplete;
      demo.button('Check validity & serialize', () => {
        log(
          JSON.stringify({
            validity: s.validity,
            serialized: s.serializeSelection(),
          }),
        );
      });
    },
    code: `picker.name = 'months';
picker.required = true;
picker.minSelections = 2;
console.log(picker.validity, picker.serializeSelection());`,
  },
);
