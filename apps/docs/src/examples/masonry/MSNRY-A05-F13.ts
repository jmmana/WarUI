import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F13',
  'Internationalised ARIA labels',
  'All built-in accessible names, instructions and live-region messages can be localised so that screen-reader users hear messages in their language.',
  {
    attributes: [['reorderable', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Spanish labels', () => {
        s.locale = 'es';
        log(s.text('masonryLabel') + ' / ' + s.text('masonrySortable'));
      });
      button('Custom message', () => {
        s.messages = { masonryLabel: 'Tablero de tarjetas' };
        log(s.text('masonryLabel'));
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Spanish labels', () => { s.locale = 'es'; log(s.text('masonryLabel') + ' / ' + s.text('masonrySortable')); });\nbutton('Custom message', () => { s.messages = { masonryLabel: 'Tablero de tarjetas' }; log(s.text('masonryLabel')); });",
  },
);
