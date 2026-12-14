import { loadTokens } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F17',
  title: 'Design token import as swatch palettes',
  expected:
    'DTCG tokens load as grouped swatches with recursive aliases; non-color tokens are ignored with a notice.',
  controls: [
    textControl(
      'json',
      'token JSON',
      '{"brand":{"$type":"color","primary":{"$value":"#3366ff"},"accent":{"$value":"{brand.primary}"}}}',
    ),
    check('restrict', 'restrict to swatches'),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    try {
      const out = loadTokens(
        JSON.parse(String(v.json)) as Record<string, unknown>,
        (m) => log(m),
      );
      e.swatches = out.swatches.map((s) => ({ color: s.value, label: s.path }));
      log(
        Object.entries(out.groups)
          .map(
            ([g, list]) =>
              `${g}: ${list.map((s) => `${s.name}=${s.value}`).join(', ')}`,
          )
          .join('\n') + `\nrestrict: ${String(Boolean(v.restrict))}`,
      );
    } catch {
      log('Invalid JSON');
    }
  },
});
