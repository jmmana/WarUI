import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F03',
  'Thumb shapes and templates',
  'Thumbs take other shapes or your own content.',
  {
    setup: ({ s, button }) => {
      for (const shape of ['circle', 'square', 'bar', 'pill'] as const)
        button(shape, () => {
          s.thumbShape = shape;
        });
      button('Template letters', () => {
        s.thumbShape = 'pill';
        s.thumbTemplate = (index) => (index ? 'To' : 'From');
      });
    },
    code: "for (const shape of ['circle', 'square', 'bar', 'pill'] as const) button(shape, () => { s.thumbShape = shape; });\nbutton('Template letters', () => { s.thumbShape = 'pill'; s.thumbTemplate = (index) => (index ? 'To' : 'From'); });",
  },
);
