import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F07',
  'Orientation change on rotate',
  'orientation="auto" follows the shape of the splitter, as when a device rotates.',
  {
    attributes: [['orientation', 'auto']],
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const shape = (width: number, height: number) => async () => {
        s.style.inlineSize = `${width}px`;
        s.style.blockSize = `${height}px`;
        await new Promise((done) => setTimeout(done, 150));
        sizes();
      };
      button('Portrait', shape(300, 460));
      button('Landscape', shape(640, 300));
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst shape = (width: number, height: number) => async () => { s.style.inlineSize = `${width}px`; s.style.blockSize = `${height}px`; await new Promise((done) => setTimeout(done, 150)); sizes(); };\nbutton('Portrait', shape(300, 460));\nbutton('Landscape', shape(640, 300));",
  },
);
