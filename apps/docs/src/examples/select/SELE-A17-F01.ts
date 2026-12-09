import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F01',
  'Default Theme Driven by Design Tokens',
  'Override one token and the control follows.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Square corners': (el) => (el.style.cssText = '--war-radius-md: 0'),
      Default: (el) => (el.style.cssText = ''),
    },
  },
);
