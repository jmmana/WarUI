import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F08',
  'Size Variants',
  'Small, medium and large controls.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      Small: (el) => (el.size = 'sm'),
      Medium: (el) => (el.size = 'md'),
      Large: (el) => (el.size = 'lg'),
    },
  },
);
