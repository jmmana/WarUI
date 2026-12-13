import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F20',
  title: 'Current and Selected Markers Per View',
  description:
    'Highlights the current period and propagates the selected marker upward to ancestor year and decade cells.',
  props: {
    inline: true,
    startView: 'year',
    value: '2012-05',
    viewYear: 2012,
    showToday: true,
    today: new Date(2015, 0, 1),
  },
});
