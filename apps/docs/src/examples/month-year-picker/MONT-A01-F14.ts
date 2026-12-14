import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F14',
  'Controlled and uncontrolled value',
  'Supports uncontrolled defaultValue at mount and controlled value bound from the host application.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.value = '2025-04';
      await s.updateComplete;
      demo.button('Set controlled 2025-08', async () => {
        s.value = '2025-08';
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
      demo.button('Clear controlled value', async () => {
        s.value = null;
        await s.updateComplete;
        log('value=null');
      });
    },
    code: `picker.value = '2025-04';
picker.value = null; // clears selection`,
  },
);
