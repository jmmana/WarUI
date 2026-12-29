import {
  check,
  pickerExample,
  select,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F03',
  title: 'Decade view grid',
  description:
    'Decades around the active century, labelled by their first year or a custom formatter.',
  expectedBehavior:
    'The decade view shows twelve decades. decade-cell-click fires and a click drills down to years.',
  controls: [
    select('format', 'decadeLabelFormat', 'start', ['start', 'range']),
    select('year', 'viewDate century', '2026', [
      '1996',
      '2026',
      '2050',
      '2100',
    ]),
    check('custom', 'custom decadeLabelFormatter', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'decadeLabelFormat',
      type: "'start' | 'range'",
      description: '"2020s" or "2020-2029".',
    },
    {
      kind: 'Property',
      name: 'decadeLabelFormatter',
      type: '(startYear: number) => string',
      description: 'Label of each decade cell.',
    },
    {
      kind: 'Event',
      name: 'war-decade-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a decade cell is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{
      mode: 'date',
      startView: 'decade',
      decadeLabelFormat: v.format,
      viewDate: Date.UTC(Number(v.year), 0, 1),
      ...(v.custom
        ? {
            decadeLabelFormatter: (y: number) => `${String(y)} +`,
          }
        : {}),
    },
  }),
  setup(h, v) {
    h.el.show();
    h.el.addEventListener('war-decade-cell-click', (e) => {
      h.log(`decade-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
