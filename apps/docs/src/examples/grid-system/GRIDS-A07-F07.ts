import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F07',
  'Plural-aware messages',
  'Supports message templates with plural categories and optional selectors, so counts read correctly in languages with several forms. Templates are validated.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const n of [0, 1, 2, 5])
        button(`${n}`, () => log(s.text('kitItems', { count: n })));
      button('Spanish', () => {
        s.locale = 'es';
        log(
          s.text('kitItems', { count: 1 }) +
            ' / ' +
            s.text('kitItems', { count: 3 }),
        );
      });
    },
    code: "for (const n of [0, 1, 2, 5]) button(`${n}`, () => log(s.text('kitItems', { count: n })));\nbutton('Spanish', () => { s.locale = 'es'; log(s.text('kitItems', { count: 1 }) + ' / ' + s.text('kitItems', { count: 3 })); });",
  },
);
