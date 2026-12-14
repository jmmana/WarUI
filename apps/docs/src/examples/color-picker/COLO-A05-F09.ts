import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F09',
  title: 'Nearest compliant color suggestion',
  expected:
    'suggestCompliantColor returns the closest color with the same hue and chroma that reaches the target ratio, lighter or darker as chosen, or nothing when no color can.',
  controls: [
    numberControl('target', 'target ratio', 4.5, 1, 21),
    choice('direction', 'contrastSuggestDirection', 'auto', [
      'auto',
      'lighter',
      'darker',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    button('Suggest', () =>
      log(
        String(
          e.suggestCompliantColor({
            target: Number(v.target),
            direction: v.direction as 'auto',
          }),
        ),
      ),
    );
  },
});
