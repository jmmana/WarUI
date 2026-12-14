import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F21',
  title: 'Adaptive display mode by breakpoint',
  expected:
    'Rules are checked in the order written; the first matching media query wins, then the default. A change emits displayModeChange with the previous mode, next mode and matched rule, and the color survives the switch. An invalid rule map falls back to the default mode with a warning.',
  controls: [
    {
      name: 'rules',
      label: 'Rule map (JSON)',
      type: 'text',
      default:
        '{"default":"popover","max-width:600px":"bottom-sheet","pointer:coarse":"bottom-sheet"}',
    },
    choice('fallback', 'Base mode', 'popover', [
      'popover',
      'dropdown',
      'modal',
    ]),
  ],
  setup(e, v, log) {
    e.displayMode = v.fallback as typeof e.displayMode;
    try {
      e.adaptiveRules = JSON.parse(String(v.rules)) as typeof e.adaptiveRules;
    } catch {
      log('Invalid JSON; adaptive rules not applied');
    }
    e.addEventListener('displayModeChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
