import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A08-F08',
  'Colour scales and categorical palettes',
  'Groups get a colour and a symbol, so colour is never the only cue.',
  {
    attributes: [
      ['label', 'Type a letter a'],
      ['palette', 'categorical'],
      [
        'suggestions',
        'Apple|Fruit; Banana|Fruit; Carrot|Vegetables; Dill|Herbs',
      ],
    ],
    actions: [
      [
        'categorical',
        (box) => {
          box.palette = 'categorical';
        },
      ],
      [
        'sequential',
        (box) => {
          box.palette = 'sequential';
        },
      ],
      [
        'diverging',
        (box) => {
          box.palette = 'diverging';
        },
      ],
    ],
    readout: (box) => `palette: ${box.palette}`,
  },
);
