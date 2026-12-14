import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F20',
  title: 'Headless color intelligence utilities',
  expected:
    'The same helpers run without any panel: ratio, APCA, harmony, scale, suggestion, simulation and compliance.',
  controls: [],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    button('Run helpers', () =>
      log(
        JSON.stringify({
          ratio: e.getContrastRatio(),
          apca: e.getApcaContrast(),
          harmony: e.getHarmony('triadic'),
          scale: e.getScale('tints', 3),
          suggestion: e.suggestCompliantColor(),
          cvd: e.simulateCvd('deuteranopia'),
          compliance: e.checkCompliance(),
        }),
      ),
    );
  },
});
