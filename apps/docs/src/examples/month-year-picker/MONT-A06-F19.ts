import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F19',
  'Dependent constraints from another field (start/end linking)',
  'Links min/max to another field via linkedMin/linkedMax with markInvalid, clear, or shift dependency policies.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.defaultValue = '2025-06';
      s.linkedMin = { value: '2025-02', label: 'From' };
      s.dependencyPolicy = 'shift';
      s.show();
      await s.updateComplete;
      demo.button('Move From to 2025-08', async () => {
        s.linkedMin = { value: '2025-08', label: 'From' };
        await s.updateComplete;
        log(`To value=${s.getValue()?.key ?? 'null'}`);
      });
    },
    code: `picker.linkedMin = { value: '2025-02', label: 'From' }; picker.dependencyPolicy = 'shift';`,
  },
);
