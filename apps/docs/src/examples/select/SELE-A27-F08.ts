import { selectCreateScheduler, selectDebounced } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F08',
  'Deterministic behaviour under fake timers',
  'A 200 ms debounce fires only once, at the right time.',
  {
    attributes: [['label', 'Deterministic behaviour under fake timers']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const clock = selectCreateScheduler();
        const calls: string[] = [];
        const search = selectDebounced(clock, 200, (q: string) =>
          calls.push(q),
        );
        search('a');
        clock.advance(100);
        search('ab');
        clock.advance(200);
        return `calls: ${calls.join()} at t=${clock.now()}`;
      })(),
  },
);
