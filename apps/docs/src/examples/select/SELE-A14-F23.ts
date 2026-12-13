import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F23',
  'Benchmark runner',
  'Times a local filter over the option count you choose.',
  {
    options: many,
    attributes: [
      ['virtual', true],
      ['searchable', true],
      ['index-search', true],
    ],
    actions: {
      'Run 10,000 filters': (el) => {
        const began = performance.now();
        for (let i = 0; i < 100; i++) el.search(String(i));
        el.search('');
        el.dataset.lastRun =
          String(Math.round(performance.now() - began)) + ' ms';
      },
    },
    state: (el) => 'Last run: ' + (el.dataset.lastRun ?? 'none yet'),
  },
);
