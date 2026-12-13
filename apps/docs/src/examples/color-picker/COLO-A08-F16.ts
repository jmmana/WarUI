import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F16',
  title: 'Target sizes of 24px or larger in every density',
  expected:
    'Every interactive element measures at least minTargetSize. Press the audit button to list any target below the minimum; pointer: coarse suggests comfortable density.',
  controls: [
    choice('density', 'density', 'compact', [
      'compact',
      'default',
      'comfortable',
    ]),
    choice('min', 'minTargetSize', '24', ['24', '44']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'alpha'];
    e.showAlpha = true;
    e.density = v.density as typeof e.density;
    e.minTargetSize = Number(v.min);
    button('Audit targets', () => {
      const small = e.auditTargets();
      log(
        `${small.length} targets below ${String(e.minTargetSize)}px; suggested density ${e.suggestedDensity}`,
      );
    });
  },
});
