import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F07',
  'Plural-aware messages',
  'Built-in counts pick the right plural, here for the number of panes.',
  {
    setup: ({ s, log, button }) => {
      for (const count of [1, 3])
        button(`${count}`, () => log(s.text('kitItems', { count })));
      button('Spanish', async () => {
        s.locale = 'es';
        await new Promise((done) => setTimeout(done, 200));
        log(s.text('kitItems', { count: s.paneCount }));
      });
    },
    code: "for (const count of [1, 3]) button(`${count}`, () => log(s.text('kitItems', { count })));\nbutton('Spanish', async () => { s.locale = 'es'; await new Promise((done) => setTimeout(done, 200)); log(s.text('kitItems', { count: s.paneCount })); });",
  },
);
