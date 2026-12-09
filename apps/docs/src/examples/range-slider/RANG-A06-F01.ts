import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F01',
  'Dynamic bounds from data',
  'Bounds computed from data move the scale and keep the range inside it.',
  {
    setup: ({ s, log, button }) => {
      const sets = [
        [12, 40, 77],
        [300, 520, 910],
      ];
      let next = 0;
      button('Load other data', () => {
        const data = sets[next++ % 2]!;
        s.min = Math.min(...data);
        s.max = Math.max(...data);
        log(`bounds ${s.min}–${s.max}`);
      });
    },
    code: "const sets = [[12, 40, 77], [300, 520, 910]];\nlet next = 0;\nbutton('Load other data', () => { const data = sets[next++ % 2]!; s.min = Math.min(...data); s.max = Math.max(...data); log(`bounds ${s.min}–${s.max}`); });",
  },
);
