import { selectCreateScheduler, selectWaitFor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F07',
  'Async and search harness with explicit waiting',
  'Wait on state, not on sleeps.',
  {
    attributes: [['label', 'Async and search harness with explicit waiting']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        const clock = selectCreateScheduler();
        let loaded = false;
        clock.setTimeout(() => (loaded = true), 300);
        const waiting = selectWaitFor(() => loaded, clock);
        await Promise.resolve();
        clock.advance(400);
        return `loaded after virtual 300ms: ${await waiting}`;
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
