import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F16',
  title: 'Truncation with adornments',
  description: 'label-lines clamps the label while icons keep their size.',
  expectedBehavior: 'The label is limited to two lines.',
  label: 'Create a new quarterly financial report for the whole team',
  attributes: [
    ['overflow', 'wrap'],
    ['label-lines', '2'],
    ['max-width', '12rem'],
    ['icon', 'plus'],
    ['badge', '3'],
  ],
});
