import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F01',
  'Plain JavaScript usage',
  'Plain DOM code creates the element and listens to war-change.',
  {
    attributes: [
      ['label', 'From markup'],
      ['value', '20,80'],
    ],
    setup: ({ stage, doc, log }) => {
      const made = doc.createElement('war-range-slider');
      made.setAttribute('label', 'Created with createElement');
      made.setAttribute('value', '10,40');
      made.addEventListener('war-change', (event) =>
        log((event as CustomEvent<{ value: unknown }>).detail.value),
      );
      stage.append(made);
    },
    code: "const made = doc.createElement('war-range-slider');\nmade.setAttribute('label', 'Created with createElement');\nmade.setAttribute('value', '10,40');\nmade.addEventListener('war-change', (event) => log((event as CustomEvent<{ value: unknown }>).detail.value));\nstage.append(made);",
  },
);
