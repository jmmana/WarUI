import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F09',
  'Resize and container responsiveness',
  'Percent panes follow the container; pixel panes keep their size.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.firstElementChild!.setAttribute('data-size', '160px');
      for (const width of [420, 760])
        button(`${width}px`, async () => {
          s.style.inlineSize = `${width}px`;
          await new Promise((done) => setTimeout(done, 150));
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.firstElementChild!.setAttribute('data-size', '160px');\nfor (const width of [420, 760]) button(`${width}px`, async () => { s.style.inlineSize = `${width}px`; await new Promise((done) => setTimeout(done, 150)); sizes(); });",
  },
);
