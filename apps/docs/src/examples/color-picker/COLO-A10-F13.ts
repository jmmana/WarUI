import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F13',
  title: 'Render overrides for thumbs and handle',
  expected:
    'The chosen renderer swaps in custom markup while dragging and keyboard control keep working; the props panel shows the spread props.',
  controls: [
    choice('handle', 'handle renderer', 'crosshair', [
      'default',
      'crosshair',
      'magnifier',
    ]),
    choice('thumb', 'thumb renderer', 'arrow', ['default', 'arrow', 'label']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    const mark = { crosshair: '+', magnifier: 'o', arrow: 'v' } as Record<
      string,
      string
    >;
    e.renderAreaHandle =
      v.handle === 'default' ? undefined : () => mark[String(v.handle)];
    e.renderThumb =
      v.thumb === 'default'
        ? undefined
        : (s) =>
            v.thumb === 'label'
              ? String(
                  Math.round(Number((s.position as { x: number }).x) * 100),
                )
              : mark.arrow;
    void e.updateComplete.then(() =>
      log(JSON.stringify(e.getHandleProps('hue'))),
    );
  },
});
