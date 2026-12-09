import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F02',
  'Translatable strings',
  'Built-in texts come in common languages and each one can be replaced.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Spanish', () => {
        s.locale = 'es';
        log(s.text('kitRetry'));
      });
      button('Override a message', () => {
        s.messages = { tourNext: 'Onwards' };
      });
    },
    code: "show();\nbutton('Spanish', () => { s.locale = 'es'; log(s.text('kitRetry')); });\nbutton('Override a message', () => { s.messages = { tourNext: 'Onwards' }; });",
  },
);
