import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F03',
  title: 'Day cell states: selected, hover, focus',
  description:
    'Selected, hover and focus states combine on a day cell and day-click and day-hover events report them.',
  expectedBehavior:
    'Clicking a day selects it after day-click fires. Hovering emits day-hover. The focus ring shows only for keyboard focus.',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'war-day-click',
      type: '{ date, wall, event }',
      description: 'Fires before value-change.',
    },
    {
      kind: 'Event',
      name: 'war-day-hover',
      type: '{ date, wall, event }',
      description: 'Fires when the pointer enters a day.',
    },
    {
      kind: 'Property',
      name: 'focusedDate',
      type: 'Date',
      description: 'Date of the cell with the roving focus.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({ mode: 'date', valueType: 'date', ...{} }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-day-click', (e) => {
      h.log(
        `day-click ${show((e as CustomEvent<{ date: Date }>).detail.date)}`,
      );
    });
    h.el.addEventListener('war-day-hover', (e) => {
      h.log(
        `day-hover ${show((e as CustomEvent<{ date: Date }>).detail.date)}`,
      );
    });
  },
});
