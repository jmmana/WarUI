import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F08',
  'Locale-specific empty and error messages',
  'Built-in status messages (empty state, loading, errors) are localised and can be overridden per locale.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.layout();
      button('English', () => {
        s.locale = 'en';
        log(s.text('kitEmpty'));
      });
      button('Spanish', () => {
        s.locale = 'es';
        log(s.text('kitEmpty'));
      });
      button('Own message', () => {
        s.messages = { kitEmpty: 'No cards yet' };
        log(s.text('kitEmpty'));
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.layout();\nbutton('English', () => { s.locale = 'en'; log(s.text('kitEmpty')); });\nbutton('Spanish', () => { s.locale = 'es'; log(s.text('kitEmpty')); });\nbutton('Own message', () => { s.messages = { kitEmpty: 'No cards yet' }; log(s.text('kitEmpty')); });",
  },
);
