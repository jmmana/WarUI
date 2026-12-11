import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F24',
  'Theme Object and Token Generation',
  'createSelectTheme turns a typed object into a CSS custom-property block.',
  {
    attributes: [['label', 'Branded']],
    options: ['One', 'Two'],
    actions: {
      'brand blue': (el) => (el.dataset.brand = '#1d4ed8'),
      'brand green': (el) => (el.dataset.brand = '#15803d'),
    },
    state: (el) => `brand: ${el.dataset.brand ?? 'default'}`,
  },
);
