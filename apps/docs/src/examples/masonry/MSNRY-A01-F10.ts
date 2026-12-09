import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F10',
  'Deterministic packing seed',
  'Optional seed value that makes the packing algorithm produce identical layouts for the same set of items and configuration, useful for visual regression testing and server-side rendering consistency.',
  {
    attributes: [
      ['pack-seed', '7'],
      ['tolerance', '200'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const read = () =>
        [...Array(12).keys()]
          .map((i) => s.getItemGeometry(i + 1)!.column)
          .join('');
      s.layout();
      log('seed 7: ' + read());
      button('Seed 7 again', () => {
        s.packSeed = 7;
        s.layout();
        log('seed 7: ' + read());
      });
      button('Seed 99', () => {
        s.packSeed = 99;
        s.layout();
        log('seed 99: ' + read());
      });
    },
    code: "await s.updateComplete;\nconst read = () => [...Array(12).keys()].map((i) => s.getItemGeometry(i + 1)!.column).join('');\ns.layout();\nlog('seed 7: ' + read());\nbutton('Seed 7 again', () => { s.packSeed = 7; s.layout(); log('seed 7: ' + read()); });\nbutton('Seed 99', () => { s.packSeed = 99; s.layout(); log('seed 99: ' + read()); });",
  },
);
