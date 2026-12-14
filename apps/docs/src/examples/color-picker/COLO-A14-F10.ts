import { convertColor, mulberry32 } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F10',
  title: 'Seeded round-trip property check',
  expected:
    'Seeded hex samples survive hex to rgb to hsl to rgb to hex and the run is reproducible.',
  controls: [
    numberControl('seed', 'seed', 42),
    numberControl('n', 'samples', 500),
  ],
  setup(e, v, log) {
    const rand = mulberry32(Number(v.seed));
    let bad = 0;
    for (let i = 0; i < Number(v.n); i++) {
      const hex = `#${Math.floor(rand() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`;
      const r = convertColor(hex, 'rgb');
      const h = r.ok ? convertColor(r.value, 'hsl', { precision: 6 }) : r;
      const r2 = h.ok ? convertColor(h.value, 'rgb') : h;
      const back = r2.ok ? convertColor(r2.value, 'hex') : r2;
      if (!back.ok || back.value !== hex) bad++;
    }
    log(`${bad} mismatches`);
  },
});
