import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F10',
  'Locale-aware sorting and labels',
  'Preset labels sort by the locale and large numbers abbreviate.',
  {
    attributes: [
      ['label', 'Visits'],
      ['value', '10000,2500000'],
      ['max', '5000000'],
      ['collator', true],
    ],
    setup: ({ s, button }) => {
      s.presets = [
        { label: 'Östra', value: [0, 1000] },
        { label: 'Zeta', value: [0, 5000] },
        { label: 'Alfa', value: [0, 9000] },
      ];
      button('Swedish order', () => {
        s.locale = 'sv';
      });
      button('German order', () => {
        s.locale = 'de';
      });
      button('Abbreviate', () => {
        s.abbreviate = !s.abbreviate;
      });
    },
    code: "s.presets = [{ label: 'Östra', value: [0, 1000] }, { label: 'Zeta', value: [0, 5000] }, { label: 'Alfa', value: [0, 9000] }];\nbutton('Swedish order', () => { s.locale = 'sv'; });\nbutton('German order', () => { s.locale = 'de'; });\nbutton('Abbreviate', () => { s.abbreviate = !s.abbreviate; });",
  },
);
