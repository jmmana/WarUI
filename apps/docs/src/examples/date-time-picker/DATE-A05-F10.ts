import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F10',
  title: 'Decade as terminal selection view',
  description:
    'A decade-granular picker that commits the first or last instant of the chosen decade.',
  expectedBehavior:
    'Choosing a decade commits a value anchored by decadeValueAnchor.',
  controls: [
    select('decadeValueAnchor', 'decadeValueAnchor', 'start', ['start', 'end']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'decadeValueAnchor',
      type: "'start' | 'end'",
      description: 'Boundary stored for a decade.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'decade', decadeValueAnchor: v.decadeValueAnchor },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
