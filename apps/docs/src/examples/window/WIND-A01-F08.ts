import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F08',
  title: 'Controlled state',
  description:
    'The host owns the state: user actions only raise requests it can accept or refuse.',
  expected:
    'Press a title bar button: nothing changes unless "Accept requests" is ticked.',
  events: ['war-change-request'],
  controls: [
    {
      name: 'accept',
      label: 'Accept requests',
      type: 'checkbox',
      default: false,
    },
  ],
  windows: [{ controlled: true }],
  setup: ({ win, values }) => {
    win.addEventListener('war-change-request', (event) => {
      if (!values.accept) return;
      const { open, windowState, bounds } = (event as CustomEvent).detail;
      if (open !== undefined) win.open = open;
      if (windowState) win.windowState = windowState;
      if (bounds) win.setBounds(bounds);
    });
  },
});
