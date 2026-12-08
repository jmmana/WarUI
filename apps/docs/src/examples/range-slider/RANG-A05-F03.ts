import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F03',
  'Custom validation rules',
  'Your own rules add error messages.',
  {
    attributes: [
      ['label', 'Budget'],
      ['value', '20,80'],
    ],
    setup: ({ s, button }) => {
      s.validators = [
        (value) =>
          Number(value[1]) - Number(value[0]) < 20
            ? 'Choose at least 20 of width.'
            : null,
      ];
      s.addEventListener('war-change', () => s.checkValidity());
      button('Narrow it', () => {
        s.setRange(40, 45);
        s.checkValidity();
      });
    },
    code: "s.validators = [(value) => (Number(value[1]) - Number(value[0]) < 20 ? 'Choose at least 20 of width.' : null)];\ns.addEventListener('war-change', () => s.checkValidity());\nbutton('Narrow it', () => { s.setRange(40, 45); s.checkValidity(); });",
  },
);
