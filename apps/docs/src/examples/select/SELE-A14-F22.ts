import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F22',
  'Local performance instrumentation',
  'war-perf reports view timings to your own code; nothing is sent.',
  {
    options: numbered,
    attributes: [
      ['instrument', true],
      ['searchable', true],
    ],
    events: ['war-perf'],
  },
);
