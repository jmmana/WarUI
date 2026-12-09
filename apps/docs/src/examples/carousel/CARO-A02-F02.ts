import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F02',
  'Rubber-band edge resistance in finite mode (edgeResistance)',
  'Dragging past the first or last slide gives way a little and springs back.',
  {
    setup: ({ s, log, button }) => {
      s.edgeResistance = 0.35;
      log('Drag the first slide to the right with the mouse.');
      for (const value of [0, 0.35, 0.8])
        button(`Resistance ${value}`, () => {
          s.edgeResistance = value;
          log(`edgeResistance ${s.edgeResistance}`);
        });
    },
    code: "s.edgeResistance = 0.35;\nlog('Drag the first slide to the right with the mouse.');\nfor (const value of [0, 0.35, 0.8]) button(`Resistance ${value}`, () => { s.edgeResistance = value; log(`edgeResistance ${s.edgeResistance}`); });",
  },
);
