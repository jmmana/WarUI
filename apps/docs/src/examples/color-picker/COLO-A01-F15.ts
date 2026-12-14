import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

const sides = ['bottom', 'top', 'start', 'end'];
const placements = sides.flatMap((side) => [
  side,
  `${side}-start`,
  `${side}-end`,
]);

export default colorpickerExample({
  id: 'COLO-A01-F15',
  title: 'Overlay placement and collision handling',
  expected:
    'The overlay opens on the chosen side, flips to the opposite side when it would overflow, and shifts to stay inside the viewport. The resolved side is exposed as data-placement. Position follows scroll and resize. Portal to viewport escapes clipping; inline keeps the overlay in the host box.',
  controls: [
    choice('placement', 'Placement', 'bottom-start', placements),
    {
      name: 'offset',
      label: 'Offset',
      type: 'number',
      default: 4,
      min: 0,
      max: 32,
    },
    check('flip', 'Flip', true),
    check('shift', 'Shift', true),
    choice('portal', 'Portal target', 'viewport', ['viewport', 'inline']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.defaultOpen = true;
    e.placement = v.placement as typeof e.placement;
    e.offset = Number(v.offset);
    e.flip = Boolean(v.flip);
    e.shift = Boolean(v.shift);
    e.portalTarget = v.portal === 'inline' ? 'inline' : 'viewport';
    e.addEventListener('openChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
