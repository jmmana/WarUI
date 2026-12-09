import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F18',
  'Cancelable open and close',
  'Block opening or closing.',
  {
    actions: {
      'Block next open': (e) =>
        e.addEventListener('war-before-open', (x) => x.preventDefault(), {
          once: true,
        }),
      'Block next close': (e) =>
        e.addEventListener('war-before-close', (x) => x.preventDefault(), {
          once: true,
        }),
    },
    events: ['war-before-open', 'war-before-close', 'war-open', 'war-close'],
  },
);
