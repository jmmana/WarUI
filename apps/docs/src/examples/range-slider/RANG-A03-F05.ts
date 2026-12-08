import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F05',
  'Non-linear stops and categories',
  'Thumbs snap to named categories.',
  {
    attributes: [
      ['label', 'Size'],
      ['label-field', 'name'],
    ],
    setup: ({ s, log, button }) => {
      s.stops = [
        { key: 'xs', name: 'Extra small' },
        { key: 's', name: 'Small' },
        { key: 'm', name: 'Medium' },
        { key: 'l', name: 'Large' },
      ];
      s.value = ['s', 'm'];
      button('Read keys', () => log(s.getState().value));
    },
    code: "s.stops = [{ key: 'xs', name: 'Extra small' }, { key: 's', name: 'Small' }, { key: 'm', name: 'Medium' }, { key: 'l', name: 'Large' }];\ns.value = ['s', 'm'];\nbutton('Read keys', () => log(s.getState().value));",
  },
);
