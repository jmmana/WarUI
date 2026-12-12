import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F21',
  'Range presets',
  'Renders clickable range presets resolved against a configurable reference date, highlighting only when matching the active value.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.presetReferenceDate = new Date(2025, 5, 15);
      s.presets = [
        {
          id: 'ytd',
          label: 'Year to date',
          resolve: (d) => ({
            start: { year: d.getFullYear(), month: 1 },
            end: { year: d.getFullYear(), month: d.getMonth() + 1 },
          }),
        },
        {
          id: 'q1',
          label: 'Q1',
          resolve: (d) => ({
            start: { year: d.getFullYear(), month: 1 },
            end: { year: d.getFullYear(), month: 3 },
          }),
        },
      ];
      s.show();
      await s.updateComplete;
      demo.button('Apply YTD preset', async () => {
        s.applyPreset('ytd');
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.presets = [{ id: 'ytd', label: 'YTD', resolve: (d) => ({ start: { year: d.getFullYear(), month: 1 }, end: { year: d.getFullYear(), month: d.getMonth() + 1 } }) }];`,
  },
);
