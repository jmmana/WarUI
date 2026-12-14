import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F01',
  title: 'Rendering strategy selection (auto / css / canvas)',
  expected:
    'Switching the strategy re-renders the area without changing the color; auto resolves to css or canvas and reports why.',
  controls: [
    choice('strategy', 'renderStrategy', 'auto', ['auto', 'css', 'canvas']),
    choice('space', 'colorSpace', 'hsv', ['hsv', 'hsl', 'oklch']),
    check('badge', 'show strategy badge', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(210, 70%, 50%)';
    e.renderStrategy = v.strategy as typeof e.renderStrategy;
    e.onRenderStrategyResolved = (d) => {
      if (v.badge)
        log(
          `${d.requested} -> ${d.resolved} (${d.reason}), space ${String(v.space)}`,
        );
    };
  },
});
