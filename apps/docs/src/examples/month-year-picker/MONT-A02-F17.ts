import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F17',
  'Adjusting one endpoint of an existing range',
  'Edits only the activeEndpoint (start or end) of an existing range when editMode is "endpoint" and supports focusEndpoint().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.editMode = 'endpoint';
      s.activeEndpoint = 'end';
      s.defaultRangeValue = {
        start: { year: 2025, month: 3 },
        end: { year: 2025, month: 6 },
      };
      s.show();
      await s.updateComplete;
      demo.button('Focus start endpoint', async () => {
        s.focusEndpoint('start');
        await s.updateComplete;
        log(`activeEndpoint=${s.activeEndpoint}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.editMode = 'endpoint';
picker.focusEndpoint('end');`,
  },
);
