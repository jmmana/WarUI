import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F02',
    title: 'Keyboard map',
    description:
      'List every key the tooltip reacts to and log the keys pressed on the trigger.',
    expectedBehavior:
      'Press Tab, Escape, Enter or Space on the trigger. Each key is logged and the panel lists the documented keys.',
    controls: [
      choice('trigger', 'Trigger', 'hover focus', [
        'hover focus',
        'click',
        'manual',
      ]),
    ],
    render(target, { trigger }) {
      const { button, tip, output } = demo(target);
      const control = button('Settings');
      const log = output('Keys pressed: none');
      const panel = output('');
      const tooltip = tip(control, {
        content: 'Opens the settings.',
        trigger: String(trigger),
      });
      const keys: string[] = [];
      control.addEventListener('keydown', (event) => {
        keys.push(event.key);
        log.textContent = `Keys pressed: ${keys.slice(-5).join(', ')}`;
      });
      panel.textContent = tooltip.keymap
        .map((entry) => `${entry.key}: ${entry.description}`)
        .join(' | ');
    },
  },
  '<button type="button">Settings</button>',
  [
    ['trigger', 'click'],
    ['content', 'Opens the settings.'],
  ],
);
