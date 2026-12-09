import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F02',
  title: 'Year view grid',
  description: 'A page of years around the active year.',
  expectedBehavior:
    'The year view lists a window of years; year-cell-click fires and the click drills down to months.',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'war-year-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a year cell is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({ valueType: 'date', ...{ mode: 'date', startView: 'year' } }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-year-cell-click', (e) => {
      h.log(`year-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
