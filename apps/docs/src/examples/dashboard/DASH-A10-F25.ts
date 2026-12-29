import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F25',
  'Focus through refresh and reset',
  'Focus stays on its panel through refreshes and layout replacement.',
  {
    code: '{ preserveFocus: true }',
    setup({ keys, s, toggle, button, range, watch }) {
      toggle('preserveFocus', true, (value) =>
        keys.setOptions({ preserveFocus: value }),
      );
      let timer = 0;
      range('Refresh every (s)', 1, 10, 1, (seconds) => {
        clearInterval(timer);
        timer = window.setInterval(() => {
          if (!s.isConnected) return clearInterval(timer);
          s.items = s.items.map((item) => ({
            ...item,
            content: new Date().toLocaleTimeString(),
          }));
        }, seconds * 1000);
      }).dispatchEvent(new Event('input'));
      button('Replace layout', () =>
        keys.setLayout(
          s.getLayout().map((item) => ({ ...item, x: (item.x + 4) % 12 })),
        ),
      );
      button('Reset layout', () => keys.applyInitialLayout());
      watch('focus-lost');
    },
  },
);
