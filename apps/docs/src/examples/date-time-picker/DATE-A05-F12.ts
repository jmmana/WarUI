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
      type: '{ view, direction }',
      description: 'Fires on every page change.',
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
      prevLabel: String(v.prevLabel),
      nextLabel: String(v.nextLabel),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button("navigate('next')", () => {
      h.el.navigate('next');
    });
    h.el.addEventListener('war-navigation', (e) => {
      h.log(`navigation ${show((e as CustomEvent).detail)}`);
    });
  },
});
