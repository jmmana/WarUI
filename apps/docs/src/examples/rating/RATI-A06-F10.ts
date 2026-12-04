import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F10',
  'Numeric or text value readout',
  'Displays numeric or custom label readout cleanly as rating changes.',
  [
    check('showLabel', 'showLabel', true),
    check('tooltips', 'Custom labels / tooltips', true),
    choice('value', 'Rating', '4', ['1', '2', '3', '4', '5']),
  ],
  [
    ['show-label', true],
    ['default-value', '4'],
  ],
  {
    configure: (values) => [
      ['default-value', String(values.value)],
      ...(values.showLabel ? ([['show-label', true]] as const) : []),
    ],
    props: (values) => ({
      tooltips: values.tooltips
        ? ['Poor', 'Fair', 'Good', 'Great', 'Excellent']
        : [],
      labelFormat: '{value} / {max}',
    }),
  },
);
