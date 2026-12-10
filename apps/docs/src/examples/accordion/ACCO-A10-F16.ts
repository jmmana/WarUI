import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F16',
  title: 'Async guards in before events',
  expected:
    'The guard property can answer with a promise; the header is busy meanwhile.',
  controls: [],
  setup: (accordion, _values, log) => {
    accordion.guard = () =>
      new Promise((resolve) =>
        setTimeout(() => {
          log('guard resolved');
          resolve(true);
        }, 700),
      );
  },
});
