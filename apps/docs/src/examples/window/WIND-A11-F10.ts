import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F10',
  title: 'Test hooks',
  description:
    'Stable test ids, a state snapshot and an event log that can be left out of production.',
  expected: 'Interact, then read the hooks.',
  attributes: [['test-hooks', true]],
  windows: [{ testHooks: true }],
  setup: ({ win, button, log }) => {
    button('Read hooks', () => {
      log(
        [...(win.shadowRoot?.querySelectorAll('[data-testid]') ?? [])]
          .map((e) => e.getAttribute('data-testid'))
          .join(', '),
      );
      log(JSON.stringify(win.getState()));
      log(win.eventLog.map((e) => e.type).join(' '));
    });
  },
});
