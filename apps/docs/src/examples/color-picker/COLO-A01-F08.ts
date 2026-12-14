import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F08',
  title: 'Size presets',
  expected:
    'Compact/default/expanded widths are 180/240/320px, gaps 8/12/16px, slider thickness 16/24/32px. Hit areas remain at least 24px. Override --war-color-picker-width, --war-color-picker-gap or --war-color-picker-slider. Expanded includes preview and inputs unless panels is explicit.',
  controls: [
    choice('size', 'Size', 'default', ['compact', 'default', 'expanded']),
    check('explicit', 'Only hue and area'),
    check('tokens', 'Show token values'),
  ],
  setup(e, v, log, button) {
    e.size = v.size as typeof e.size;
    if (v.explicit) e.panels = ['area', 'hue'];
    if (v.tokens)
      log(
        `${e.size}: widths 180/240/320px; gaps 8/12/16px; sliders 16/24/32px; minimum hit area 24px`,
      );
  },
});
