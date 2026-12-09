import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A08-F06',
  'State attributes for styling',
  'The host exposes data-state and custom states.',
  {
    fields: [
      [
        ['label', 'State (0 to 10)'],
        ['min', '0'],
        ['max', '10'],
        ['clamp', 'false'],
        ['value', '12'],
      ],
    ],
    readout: (f) => `data-state="${f[0]!.getAttribute('data-state')}"`,
    css: '[data-numeric-demo="NUME-A08-F06"] war-numeric-text-box[data-state~="invalid"] { outline: 2px dashed var(--war-color-danger); outline-offset: 4px; }',
  },
);
