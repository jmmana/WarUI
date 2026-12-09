import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F02',
  'Translatable strings',
  'Makes every built-in text, including labels, messages, tooltips and announcements, replaceable through a message catalog with plurals and placeholders. Defaults come for common languages.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Own messages', () => {
        s.messages = { kitEmpty: 'Nada que mostrar', kitRetry: 'Reintentar' };
        log(s.text('kitEmpty') + ' / ' + s.text('kitRetry'));
      });
      button('Reset', () => {
        s.messages = null;
        log(s.text('kitEmpty'));
      });
    },
    code: "button('Own messages', () => { s.messages = { kitEmpty: 'Nada que mostrar', kitRetry: 'Reintentar' }; log(s.text('kitEmpty') + ' / ' + s.text('kitRetry')); });\nbutton('Reset', () => { s.messages = null; log(s.text('kitEmpty')); });",
  },
);
