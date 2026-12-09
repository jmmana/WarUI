import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F09',
  'Custom highlight renderer',
  'renderOption receives the matched ranges.',
  {
    attributes: [['searchable', true]],
    options: cities,
    props: {
      renderOption: (
        _: unknown,
        s: { label: string; ranges: [number, number][] },
      ) =>
        s.ranges.length
          ? `${s.label} (match at ${s.ranges.map(([a]) => a + 1).join(', ')})`
          : s.label,
    },
  },
);
