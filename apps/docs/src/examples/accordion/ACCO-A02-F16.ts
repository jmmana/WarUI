import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F16',
  title: 'Custom async persistence adapter',
  expected:
    'A load/save adapter replaces web storage; load may answer asynchronously.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log) => {
    let remote: string[] = ['returns'];
    accordion.persistence = {
      load: () =>
        new Promise((resolve) => setTimeout(() => resolve(remote), 300)),
      save: (values) => {
        remote = values;
        log(`saved remotely: ${JSON.stringify(values)}`);
      },
    };
    accordion.refresh();
  },
});
