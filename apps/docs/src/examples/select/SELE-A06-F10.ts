import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F10',
  'Request timeout',
  'A request slower than one second fails.',
  {
    attributes: [['load-timeout', '1000']],
    options: [],
    props: { loader: () => new Promise<string[]>(() => {}) },
    events: ['war-load-error'],
  },
);
