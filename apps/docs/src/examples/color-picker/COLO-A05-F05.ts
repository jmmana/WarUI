import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F05',
  title: 'AA and AAA compliance badges',
  expected:
    'Badges show pass or fail for AA and AAA with the WCAG thresholds for normal or large text. A custom badgeRenderer can replace the badge content.',
  controls: [choice('size', 'contrastTextSize', 'normal', ['normal', 'large'])],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrastBadges = true;
    e.showContrast = true;
    e.contrastTextSize = v.size as typeof e.contrastTextSize;
    for (const name of ['complianceChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
