import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F11',
  title: 'APCA guidance and APCA-based overlay',
  expected:
    'With the apca algorithm the contour follows the Lc target. Compare mode draws the WCAG contour solid and the APCA contour dashed with a text legend. Guidance chips show which use cases the color meets.',
  controls: [
    choice('algorithm', 'contrastOverlayAlgorithm', 'apca', ['wcag', 'apca']),
    numberControl('lc', 'contrastOverlayTarget', 75, 0, 108),
    check('compare', 'contrastOverlayCompare', true),
  ],
  setup(e, v) {
    e.panels = ['area', 'hue', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 40 };
    e.apca = true;
    e.contrastOverlay = true;
    e.contrastOverlayAlgorithm =
      v.algorithm as typeof e.contrastOverlayAlgorithm;
    e.contrastOverlayTarget = Number(v.lc);
    e.contrastOverlayCompare = Boolean(v.compare);
  },
});
