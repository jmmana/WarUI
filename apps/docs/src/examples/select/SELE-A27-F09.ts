import { selectCreateScheduler } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F09',
  'Injectable scheduler',
  'A custom clock replaces global timers.',
  {
    attributes: [['label', 'Injectable scheduler']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const clock = selectCreateScheduler();
        let fired = 0;
        const id = clock.setTimeout(() => (fired += 1), 10);
        clock.setTimeout(() => (fired += 10), 20);
        clock.clearTimeout(id);
        clock.advance(50);
        return `fired ${fired}, pending ${clock.pending()}`;
      })(),
  },
);
