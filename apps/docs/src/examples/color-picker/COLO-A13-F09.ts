import { tryParseColor, formatColorValue } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F09',
  title: 'Standalone color utility module: parse and convert',
  expected:
    'Parsing accepts CSS color syntax and returns result objects; conversions round-trip within tolerance and run without a DOM.',
  controls: [
    textControl('input', 'input', 'rebeccapurple'),
    numberControl('precision', 'precision', 3, 0, 6),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    const r = tryParseColor(String(v.input));
    if (!r.ok) return log(`error ${r.error.code}: ${r.error.message}`);
    const rows = (
      ['hex', 'rgb', 'hsl', 'hwb', 'lab', 'oklab', 'oklch'] as const
    ).map(
      (f) =>
        `${f}: ${formatColorValue(r.color, f, { precision: Number(v.precision) })}`,
    );
    log(rows.join('\n'));
  },
});
