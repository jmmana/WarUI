import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F02',
  title: 'Events and methods',
  description:
    'Typed events for every interaction and methods that are safe before mounting.',
  expected: 'Interact and read the typed payloads.',
  events: [
    'war-open',
    'war-close',
    'war-move',
    'war-resize',
    'war-activate',
    'war-window-state-change',
  ],
  windows: [{ resizable: true }],
  setup: ({ win, button, log }) => {
    button('Call before mount', () => {
      const loose = win.ownerDocument.createElement('war-window');
      loose.moveTo(5, 5);
      loose.minimize();
      log(`safe: ${loose.windowState}`);
    });
  },
});
