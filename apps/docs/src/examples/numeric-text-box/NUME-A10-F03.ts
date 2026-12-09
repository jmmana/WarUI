import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F03',
  'Angular integration',
  'Use the Angular wrapper with ngModel.',
  {
    fields: [
      [
        ['label', 'angular binding'],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) => `bound value: ${f[0]!.value}`,
    sources: {
      angular: `<war-numeric-text-box-angular [(ngModel)]="qty"></war-numeric-text-box-angular>`,
    },
  },
);
