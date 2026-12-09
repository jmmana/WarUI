import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F08',
  'Locale switching at run time',
  'Changing locale relabels without losing the layout.',
  {
    setup: ({ s, log, button }) => {
      button('Move', () => {
        s.nudge(0, 60);
      });
      for (const locale of ['es', 'en'])
        button(locale, async () => {
          s.locale = locale;
          await new Promise((done) => setTimeout(done, 200));
          log(
            `${s.shadowRoot!.querySelector('[role=separator]')!.getAttribute('aria-label')} | ${s.getState().pixels.join('|')}`,
          );
        });
    },
    code: "button('Move', () => { s.nudge(0, 60); });\nfor (const locale of ['es', 'en']) button(locale, async () => { s.locale = locale; await new Promise((done) => setTimeout(done, 200)); log(`${s.shadowRoot!.querySelector('[role=separator]')!.getAttribute('aria-label')} | ${s.getState().pixels.join('|')}`); });",
  },
);
