import {
  check,
  pickerExample,
  select,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F02',
  title: 'Year view grid',
  description: 'A page of years around the active year.',
  expectedBehavior:
    'The year view lists a window of years; year-cell-click fires and the click drills down to months.',
  controls: [
    select('year', 'viewDate year', '2026', ['1996', '2026', '2050', '2100']),
    check('adjacent', 'showAdjacentYears', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'showAdjacentYears',
      type: 'boolean | undefined',
      description: 'false leaves out the year before and after the decade.',
    },
    {
      kind: 'Event',
      name: 'war-year-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a year cell is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'date', startView: 'year' },
    showAdjacentYears: Boolean(v.adjacent),
    viewDate: Date.UTC(Number(v.year), 0, 1),
  }),
  setup(h, v) {
    h.el.show();
    h.el.addEventListener('war-year-cell-click', (e) => {
      h.log(`year-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
