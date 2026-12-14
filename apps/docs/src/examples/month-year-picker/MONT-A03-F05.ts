import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F05',
  'Value normalization: sorting, de-duplication and output format',
  'Normalizes mixed inputs into de-duplicated arrays sorted chronologically or by selection order in object or iso-string format.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.valueOrder = 'chronological';
      s.valueFormat = 'iso-string';
      s.defaultMultiValue = ['2025-08', { year: 2025, month: 2 }, '2025-08'];
      s.show();
      await s.updateComplete;
      demo.button('Inspect normalized output', () => {
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.valueOrder = 'chronological';
picker.valueFormat = 'iso-string';`,
  },
);
