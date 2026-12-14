import { fuzzString, mulberry32, tryParseColor } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F11',
  title: 'Fuzzed parsing never throws',
  expected:
    'Random strings are rejected with a reason code and nothing throws.',
  controls: [
    numberControl('seed', 'seed', 7),
    numberControl('n', 'strings', 2000),
  ],
  setup(e, v, log) {
    const rand = mulberry32(Number(v.seed));
    const codes: Record<string, number> = {};
    for (let i = 0; i < Number(v.n); i++) {
      const r = tryParseColor(fuzzString(rand));
      const k = r.ok ? 'accepted' : r.error.code;
      codes[k] = (codes[k] ?? 0) + 1;
    }
    log(JSON.stringify(codes));
  },
});
