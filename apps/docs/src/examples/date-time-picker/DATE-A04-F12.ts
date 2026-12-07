import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F12',
  title: 'Interactive week number selection',
  description:
    'Week numbers become buttons that emit week-number-click and can select the week.',
  expectedBehavior:
    'Clicking a number emits its week, year and dates, listing disabled days separately. In week mode the row is also selected.',
  controls: [
    check('selectWeekOnWeekNumberClick', 'selectWeekOnWeekNumberClick', true),
  ],
  api: [
    {
      kind: 'Event',
      name: 'war-week-number-click',
      type: '{ weekNumber, weekYear, dates, disabledDates }',
      description: 'Fires on click, Enter or Space.',
    },
    {
      kind: 'Property',
      name: 'selectWeekOnWeekNumberClick',
      type: 'boolean',
      description: 'Also selects the week in week mode.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      mode: 'week',
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: v.selectWeekOnWeekNumberClick,
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-week-number-click', (e) => {
      h.log(`week-number-click ${show((e as CustomEvent).detail)}`);
    });
  },
});
