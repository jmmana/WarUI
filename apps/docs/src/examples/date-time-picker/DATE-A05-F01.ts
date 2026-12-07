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
    select('monthFormat', 'monthFormat', 'short', ['short', 'long']),
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'monthFormat',
      type: "'short' | 'long'",
      description: 'Month name width.',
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
