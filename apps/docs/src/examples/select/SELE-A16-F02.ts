import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F02',
  'Variants',
  'Outlined, filled and borderless.',
  {
    actions: {
      outlined: (e) => {
        e.variant = 'outlined';
      },
      filled: (e) => {
        e.variant = 'filled';
      },
      borderless: (e) => {
        e.variant = 'borderless';
      },
    },
  },
);
