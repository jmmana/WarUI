import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F21',
  'Open animation',
  'The panel fades in, except with reduced motion.',
  { actions: { Open: (e) => e.show() } },
);
