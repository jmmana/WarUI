import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F09',
  'Debounced and throttled changes',
  'Debounce or throttle reduces the input events.',
  {
    attributes: [['label', 'Type fast']],
    setup: ({ g, log, button }) => {
      let count = 0;
      g.addEventListener('war-input', () =>
        log(`event #${++count}: ${g.value}`),
      );
      button('debounce 500ms', () => {
        g.debounce = 500;
        g.throttle = 0;
      });
      button('throttle 1s', () => {
        g.debounce = 0;
        g.throttle = 1000;
      });
      button('every key', () => (g.debounce = g.throttle = 0));
    },
    code: "let count = 0;\ng.addEventListener('war-input', () => log(`event #${++count}: ${g.value}`));\nbutton('debounce 500ms', () => { g.debounce = 500; g.throttle = 0; });\nbutton('throttle 1s', () => { g.debounce = 0; g.throttle = 1000; });\nbutton('every key', () => (g.debounce = g.throttle = 0));",
  },
);
