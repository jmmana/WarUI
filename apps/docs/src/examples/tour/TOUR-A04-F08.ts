import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F08',
  'Frequency capping and priorities',
  'Requested tours queue by priority and stop at the session cap.',
  {
    setup: ({ s, log, button }) => {
      s.cap = 2;
      for (const [name, priority] of [
        ['low', 1],
        ['high', 9],
        ['middle', 5],
      ] as const)
        s.register(name, { priority, steps: [{ title: `Tour ${name}` }] });
      button('Request all three', () => {
        s.reset();
        s.request('low');
        s.request('high');
        s.request('middle');
        log(`queue: ${s.queued.join(', ')}`);
      });
      button('Finish current', () => s.next());
    },
    code: "s.cap = 2;\nfor (const [name, priority] of [['low', 1], ['high', 9], ['middle', 5]] as const) s.register(name, { priority, steps: [{ title: `Tour ${name}` }] });\nbutton('Request all three', () => { s.reset(); s.request('low'); s.request('high'); s.request('middle'); log(`queue: ${s.queued.join(', ')}`); });\nbutton('Finish current', () => s.next());",
  },
);
