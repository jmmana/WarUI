import type { WarColorPicker } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F21',
  title: 'Custom color format registration',
  expected:
    'registerFormat adds a parser and serializer. Registered ids appear in the switcher, duplicates throw, and non-CSS formats carry the notice.',
  controls: [check('nonCss', 'isCss: false', true)],
  setup(e, v, log) {
    const ctor = customElements.get(
      'war-color-picker',
    ) as typeof WarColorPicker;
    try {
      ctor.registerFormat({
        id: 'hue-only',
        label: 'Hue only',
        isCss: !v.nonCss,
        parse: (text) => {
          const m = /^h:(\d+)$/.exec(text);
          return m ? { h: Number(m[1]), s: 100, v: 100 } : undefined;
        },
        serialize: (c) => `h:${Math.round(c.h)}`,
      });
    } catch (error) {
      log(String(error));
    }
    e.panels = ['area', 'hue', 'inputs'];
    e.showFormatSwitcher = true;
    e.formats = ['hex', 'hue-only'];
    e.inputFormat = 'hue-only';
    e.value = { h: 215, s: 76, v: 96 };
  },
});
