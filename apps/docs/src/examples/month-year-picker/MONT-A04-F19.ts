import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F19',
  title: 'Min/Max Constraints Across Views',
  description:
    'Aggregate cells in year/decade views disable when fully out of range and carry data-partial when partially available.',
  props: {
    inline: true,
    startView: 'year',
    viewYear: 2015,
    minPeriod: '2015-03',
    maxPeriod: '2030-10',
  },
});
