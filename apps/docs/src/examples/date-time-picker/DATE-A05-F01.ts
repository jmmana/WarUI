import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F01',
  title: 'Month view grid',
  description:
    'Twelve month cells for the active year, with a configurable month name format.',
  expectedBehavior:
    'The month view shows twelve cells; the selected and current month are marked. month-cell-click fires when a month is clicked.',
  controls: [
    select('monthFormat', 'monthFormat', 'short', ['short', 'long', 'narrow']),
    select('monthColumns', 'monthColumns', '4', ['4', '3']),
    select('year', 'viewDate year', '2026', ['2024', '2025', '2026', '2027']),
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'monthFormat',
      type: "'short' | 'long' | 'narrow'",
      description: 'Month name width; a narrow cell is still named in full.',
    },
    {
      kind: 'Property',
      name: 'monthColumns',
      type: '3 | 4',
      description: 'Columns of the month grid; 4 when unset. The arrow keys follow it.',
    },
    {
      kind: 'Property',
      name: 'viewDate',
      type: 'Date | number',
      description: 'Month and year shown by the panel.',
    },
    {
      kind: 'Event',
      name: 'war-month-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a month cell is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{
      mode: 'date',
      startView: 'month',
      monthFormat: v.monthFormat,
      locale: v.locale,
      monthColumns: Number(v.monthColumns),
      viewDate: Date.UTC(Number(v.year), new Date().getMonth(), 1),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-month-cell-click', (e) => {
      h.log(`month-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
