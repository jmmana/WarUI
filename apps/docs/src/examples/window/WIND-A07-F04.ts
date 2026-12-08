import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F04',
  title: 'Screen-reader announcements',
  description:
    'State changes are spoken politely, bursts are grouped and verbosity is adjustable.',
  expected: 'Change state and read what was announced.',
  controls: [
    {
      name: 'level',
      label: 'Verbosity',
      type: 'select',
      default: 'all',
      options: [
        { value: 'all', label: 'All' },
        { value: 'state', label: 'State only' },
        { value: 'off', label: 'Off' },
      ],
    },
  ],
  setup: ({ win, values, button, log }) => {
    win.announceLevel = values.level as 'all';
    button('Move and maximize', () => {
      win.moveTo(40, 40);
      win.maximize();
      win.restore();
    });
    button('Show announcement', () =>
      log(
        `announced: ${win.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`,
      ),
    );
  },
});
