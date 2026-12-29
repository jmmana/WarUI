import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F03',
  'Home, End and jump navigation',
  'Home and End stay in the row; Control+Home and Control+End go to the ends.',
  {
    code: "{ rowDefinition: 'grid-row' }",
    setup({ keys, s, select, range, watch }) {
      select(
        'Row definition',
        ['grid-row', 'visual-band'],
        'grid-row',
        (value) => keys.setOptions({ rowDefinition: value as never }),
      );
      range('Panels', 4, 80, 40, (count) => {
        s.items = Array.from({ length: count }, (_, i) => ({
          id: `p${i}`,
          title: `Panel ${i + 1}`,
          x: (i % 4) * 3,
          y: Math.floor(i / 4) * 2,
          w: 3,
          h: 2,
        }));
      }).dispatchEvent(new Event('input'));
      watch('focus-change');
    },
  },
);
