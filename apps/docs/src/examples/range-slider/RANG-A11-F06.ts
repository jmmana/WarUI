import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F06',
  'Lazy loading of features',
  'A heavy formatter is loaded only on the first interaction.',
  {
    attributes: [
      ['label', 'Lazy feature'],
      ['value', '20,80'],
    ],
    setup: ({ s, log, button }) => {
      s.loadFormatter = async () => {
        log('formatter loaded');
        return (raw) => `№ ${raw}`;
      };
      button('Use the slider', () => s.focusThumb(0));
    },
    code: "s.loadFormatter = async () => { log('formatter loaded'); return (raw) => `№ ${raw}`; };\nbutton('Use the slider', () => s.focusThumb(0));",
  },
);
