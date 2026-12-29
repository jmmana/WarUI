import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F12',
  title: 'Per-view previous/next paging',
  description:
    'Previous and next move one month, year, 12 years or century depending on the view, with custom labels and a navigate() method.',
  expectedBehavior:
    'Buttons and navigate() page the current view and emit navigation.',
  controls: [
    select('startView', 'startView', 'day', ['day', 'month', 'year', 'decade']),
    check('bounds', 'min / max (this year and the next)', false),
    check('log', 'Event log', true),
    text('prevLabel', 'prevLabel', 'Back'),
    text('nextLabel', 'nextLabel', 'Forward'),
  ],
  api: [
    {
      kind: 'Method',
      name: 'navigate(direction)',
      type: 'void',
      description: 'Pages the current view.',
    },
    {
      kind: 'Event',
      name: 'war-navigation',
      type: '{ view, direction, start, end }',
      description:
        'Fires on every page change; start and end are the new window.',
    },
    {
      kind: 'Property',
      name: 'prevLabel',
      type: 'string',
      description: 'Accessible name of the previous button.',
    },
    {
      kind: 'Property',
      name: 'nextLabel',
      type: 'string',
      description: 'Accessible name of the next button.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{
      mode: 'date',
      startView: v.startView,
      ...(v.bounds
        ? {
            // valueType "date" takes the bounds as dates too.
            min: new Date(Date.UTC(new Date().getFullYear(), 0, 1)),
            max: new Date(Date.UTC(new Date().getFullYear() + 1, 11, 31)),
          }
        : {}),
      prevLabel: String(v.prevLabel),
      nextLabel: String(v.nextLabel),
    },
  }),
  setup(h, v) {
    h.el.show();
    h.button("navigate('next')", () => {
      h.el.navigate('next');
    });
    if (v.log)
      h.el.addEventListener('war-navigation', (e) => {
        h.log(`navigation ${show((e as CustomEvent).detail)}`);
      });
  },
});
