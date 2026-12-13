import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F06',
  title: 'Foreground/background role swap and multiple backgrounds',
  expected:
    'Several reference backgrounds are listed with their own ratios. Swapping the role makes the picked color the background; the ratio stays the same.',
  controls: [
    choice('role', 'contrastRole', 'foreground', ['foreground', 'background']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    e.contrastRole = v.role as typeof e.contrastRole;
    e.contrastBackgrounds = [
      { color: { h: 0, s: 0, v: 100 }, label: 'Light' },
      { color: { h: 0, s: 0, v: 10 }, label: 'Dark' },
    ];
    for (const name of ['contrastChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
