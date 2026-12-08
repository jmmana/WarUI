import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F11',
  'Submission and busy state',
  'Apply shows a busy state until submitHandler finishes.',
  {
    attributes: [
      ['label', 'Search'],
      ['value', '20,80'],
      ['apply', true],
    ],
    setup: ({ s }) => {
      s.submitHandler = () => new Promise((done) => setTimeout(done, 800));
    },
    code: 's.submitHandler = () => new Promise((done) => setTimeout(done, 800));',
  },
);
