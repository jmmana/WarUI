import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F12',
  title: 'Width-matched dropdown',
  expected:
    'The arrowless dialog matches the trigger width, clamped to minPanelWidth, and flips above when space below runs out. Resize and scrolling update its position. Escape/outside behavior matches popover.',
  controls: [
    check('match', 'Match trigger width', true),
    {
      name: 'minimum',
      label: 'Minimum panel width',
      type: 'number',
      default: 200,
      min: 120,
      max: 480,
    },
    {
      name: 'container',
      label: 'Container width',
      type: 'number',
      default: 320,
      min: 120,
      max: 640,
    },
  ],
  setup(e, v, log, button) {
    e.displayMode = 'dropdown';
    e.trigger = 'input';
    e.matchTriggerWidth = Boolean(v.match);
    e.minPanelWidth = Number(v.minimum);
    const rules = document.createElement('style');
    rules.textContent = `war-color-picker[data-dropdown-demo] { width: ${Number(v.container)}px; }`;
    e.setAttribute('data-dropdown-demo', '');
    e.append(rules);
    e.addEventListener('openChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
