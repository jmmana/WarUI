import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F14',
  'Imperative methods',
  'show, hide and toggle.',
  {
    actions: {
      show: (e) => e.show(),
      hide: (e) => e.hide(),
      toggle: (e) => e.toggle(),
    },
    events: ['war-open', 'war-close'],
  },
);
