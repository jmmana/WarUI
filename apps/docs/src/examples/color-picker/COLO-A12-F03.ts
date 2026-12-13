import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F03',
  title: 'High-DPI canvas rendering',
  expected:
    'The backing store follows cssWidth x DPR within the pixel cap; moving the thumb never redraws and a DPR change redraws once.',
  controls: [
    choice('dpr', 'devicePixelRatio', '2', ['1', '1.5', '2', '3']),
    choice('space', 'canvasColorSpace', 'auto', ['srgb', 'display-p3', 'auto']),
    numberControl('cap', 'maxCanvasPixels', 500000, 1000, 4000000),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.renderStrategy = 'canvas';
    e.devicePixelRatioOverride = Number(v.dpr);
    e.canvasColorSpace = v.space as typeof e.canvasColorSpace;
    e.maxCanvasPixels = Number(v.cap);
    e.onCanvasRedraw = (d) =>
      log(`redraw #${e.canvasRedrawCount}: ${d.width}x${d.height} @${d.dpr}x`);
  },
});
