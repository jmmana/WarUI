import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F06',
  'More than two thumbs',
  'Three thumbs split the scale into named coloured segments.',
  {
    attributes: [
      ['label', 'Levels'],
      ['value', '[20,50,80]'],
    ],
    setup: ({ s, button }) => {
      s.segments = [
        { tone: 'danger', label: 'Low' },
        { tone: 'warning', label: 'Below target' },
        { tone: 'success', label: 'Target' },
        { tone: 'info', label: 'High' },
      ];
      button('Four thumbs', () => {
        s.value = [10, 30, 60, 90];
      });
    },
    code: "s.segments = [{ tone: 'danger', label: 'Low' }, { tone: 'warning', label: 'Below target' }, { tone: 'success', label: 'Target' }, { tone: 'info', label: 'High' }];\nbutton('Four thumbs', () => { s.value = [10, 30, 60, 90]; });",
  },
);
