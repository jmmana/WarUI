import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F16',
  title: 'Portal / teleport target',
  expected:
    'The fixed overlay escapes clipping ancestors; a missing target warns and falls back to the viewport, and zIndex layers it.',
  controls: [
    choice('target', 'portalTarget', 'viewport', [
      'viewport',
      'inline',
      '#custom-layer',
    ]),
    numberControl('z', 'zIndex', 1000, 0, 5000),
    choice('scheme', 'colorScheme', 'light', ['light', 'dark']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.portalTarget = String(v.target) as typeof e.portalTarget;
    e.zIndex = Number(v.z);
    e.colorScheme = v.scheme as typeof e.colorScheme;
    e.show();
    void e.updateComplete.then(() =>
      log(
        `portal: ${e.shadowRoot?.querySelector<HTMLElement>('.overlay')?.dataset.portal ?? '-'}`,
      ),
    );
  },
});
