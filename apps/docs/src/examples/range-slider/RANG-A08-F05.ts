import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F05',
  'Exposed parts',
  'Style the exposed parts from outside with ::part().',
  {
    setup: ({ s, stage, button, el }) => {
      const style = el(
        'style',
        '.parts::part(track){block-size:.75rem}.parts::part(thumb){border-radius:2px}.parts::part(output){font-style:italic}',
      );
      stage.append(style);
      button('Toggle part styles', () => {
        s.classList.toggle('parts');
      });
    },
    code: "const style = el('style', '.parts::part(track){block-size:.75rem}.parts::part(thumb){border-radius:2px}.parts::part(output){font-style:italic}');\nstage.append(style);\nbutton('Toggle part styles', () => { s.classList.toggle('parts'); });",
  },
);
