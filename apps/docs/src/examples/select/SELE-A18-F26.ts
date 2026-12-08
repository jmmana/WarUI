import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F26',
  'Runtime direction switching',
  'Direction changes live: layout, popup and arrow keys follow.',
  {
    attributes: [
      ['label', 'City'],
      ['multiple', true],
    ],
    options: cities,
    props: { value: ['Boston', 'York'] },
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
