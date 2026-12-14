import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F04',
  'Controlled and uncontrolled multi-value binding',
  'Supports uncontrolled defaultMultiValue and controlled multiValue without mutating caller arrays.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.multiValue = ['2025-02'];
      s.show();
      await s.updateComplete;
      demo.button('Update controlled multiValue', async () => {
        s.multiValue = ['2025-02', '2025-06'];
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.multiValue = ['2025-02', '2025-06'];`,
  },
);
